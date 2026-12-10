const Provider = require('../models/Provider');
const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const { createNotification } = require('../utils/notification');

exports.registerProvider = async (req, res, next) => {
  try {
    const existing = await Provider.findOne({ userId: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Provider profile already exists' });

    const provider = await Provider.create({ userId: req.user._id, ...req.body });
    await User.findByIdAndUpdate(req.user._id, { role: 'provider' });
    res.status(201).json({ success: true, data: provider });
  } catch (err) { next(err); }
};

exports.getProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findById(req.params.id).populate('userId', 'name email');
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    const reviews = await Review.find({ providerId: provider._id, isVisible: true })
      .populate('userId', 'name businessName')
      .sort('-createdAt')
      .limit(10);

    res.json({ success: true, data: { ...provider.toObject(), reviews } });
  } catch (err) { next(err); }
};

exports.getMyProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found' });
    res.json({ success: true, data: provider });
  } catch (err) { next(err); }
};

exports.updateProviderProfile = async (req, res, next) => {
  try {
    const provider = await Provider.findOneAndUpdate({ userId: req.user._id }, req.body, { new: true, runValidators: true });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found' });
    res.json({ success: true, data: provider });
  } catch (err) { next(err); }
};

exports.uploadCredentialDoc = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    provider.documents.push({
      docType: req.body.docType,
      fileUrl: req.file.path,
      fileName: req.file.originalname,
    });
    await provider.save();
    res.json({ success: true, data: provider });
  } catch (err) { next(err); }
};

exports.getProviderDashboard = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    const [activeRequests, completedRequests, pendingRequests] = await Promise.all([
      ServiceRequest.countDocuments({ providerId: provider._id, status: { $in: ['documents_uploaded', 'under_review', 'filing_in_progress'] } }),
      ServiceRequest.countDocuments({ providerId: provider._id, status: 'completed' }),
      ServiceRequest.countDocuments({ providerId: provider._id, status: 'payment_done' }),
    ]);

    const earnings = await Payment.aggregate([
      { $match: { providerId: provider._id, status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$providerAmount' }, commission: { $sum: '$commissionAmount' } } },
    ]);

    res.json({ success: true, data: { activeRequests, completedRequests, pendingRequests, earnings: earnings[0] || { total: 0, commission: 0 }, provider } });
  } catch (err) { next(err); }
};

exports.getProviderRequests = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    const { status, page = 1, limit = 10 } = req.query;
    const query = { providerId: provider._id };
    if (status) query.status = status;

    const requests = await ServiceRequest.find(query)
      .populate('userId', 'name businessName gstin phone')
      .populate('serviceId', 'title pricingType')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await ServiceRequest.countDocuments(query);
    res.json({ success: true, data: requests, total });
  } catch (err) { next(err); }
};

exports.getProviderEarnings = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    const payments = await Payment.find({ providerId: provider._id, status: 'paid' })
      .populate('requestId', 'requestNumber')
      .sort('-createdAt');

    const summary = await Payment.aggregate([
      { $match: { providerId: provider._id, status: 'paid' } },
      { $group: { _id: null, totalEarned: { $sum: '$providerAmount' }, totalCommission: { $sum: '$commissionAmount' }, count: { $sum: 1 } } },
    ]);

    res.json({ success: true, data: { payments, summary: summary[0] || {}, withdrawableBalance: provider.withdrawableBalance } });
  } catch (err) { next(err); }
};

exports.searchProviders = async (req, res, next) => {
  try {
    const { qualification, city, state, specialisation, page = 1, limit = 12 } = req.query;
    const query = { verificationStatus: 'verified', isAvailable: true };
    if (qualification) query.qualification = qualification;
    if (city) query.city = new RegExp(city, 'i');
    if (state) query.state = new RegExp(state, 'i');
    if (specialisation) {
      const term = new RegExp(specialisation.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { displayName: term },
        { qualification: term },
        { specialisations: term },
      ];
    }

    const providers = await Provider.find(query)
      .populate('userId', 'name avatar')
      .sort('-ratingSummary.average')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Provider.countDocuments(query);
    res.json({ success: true, data: providers, total });
  } catch (err) { next(err); }
};
