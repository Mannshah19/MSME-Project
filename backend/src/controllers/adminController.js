const User = require('../models/User');
const Provider = require('../models/Provider');
const ServiceRequest = require('../models/ServiceRequest');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');
const Service = require('../models/Service');
const { sendEmail, emailTemplates } = require('../utils/email');
const { createNotification } = require('../utils/notification');

exports.getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalProviders, pendingVerifications, activeRequests, completedRequests] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      Provider.countDocuments({ verificationStatus: 'verified' }),
      Provider.countDocuments({ verificationStatus: 'pending' }),
      ServiceRequest.countDocuments({ status: { $in: ['payment_done', 'documents_uploaded', 'under_review', 'filing_in_progress'] } }),
      ServiceRequest.countDocuments({ status: 'completed' }),
    ]);

    const gmv = await Payment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, commission: { $sum: '$commissionAmount' } } }]);
    const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });

    const recentRequests = await ServiceRequest.find()
      .populate('userId', 'name businessName')
      .populate('serviceId', 'title')
      .sort('-createdAt').limit(5);

    res.json({ success: true, data: { totalUsers, totalProviders, pendingVerifications, activeRequests, completedRequests, activeSubscriptions, gmv: gmv[0] || { total: 0, commission: 0 }, recentRequests } });
  } catch (err) { next(err); }
};

exports.getProviders = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 20 } = req.query;
    const providers = await Provider.find({ verificationStatus: status })
      .populate('userId', 'name email phone createdAt')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Provider.countDocuments({ verificationStatus: status });
    res.json({ success: true, data: providers, total });
  } catch (err) { next(err); }
};

exports.verifyProvider = async (req, res, next) => {
  try {
    const { verificationStatus, verificationRemarks } = req.body;
    const provider = await Provider.findByIdAndUpdate(req.params.id, { verificationStatus, verificationRemarks }, { new: true }).populate('userId', 'name email');
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    if (verificationStatus === 'verified') {
      await sendEmail({ to: provider.userId.email, subject: 'Profile Verified - VyaparSetu', html: emailTemplates.providerVerified(provider.userId.name) }).catch(() => {});
      await createNotification({ userId: provider.userId._id, type: 'provider_verified', title: 'Profile Verified!', message: 'Your professional profile has been verified. You can now receive client requests.', link: '/provider/dashboard' });
    } else if (verificationStatus === 'rejected') {
      await createNotification({ userId: provider.userId._id, type: 'provider_verified', title: 'Profile Verification Update', message: `Your profile verification was not approved. Reason: ${verificationRemarks}`, link: '/provider/profile' });
    }

    res.json({ success: true, data: provider });
  } catch (err) { next(err); }
};

exports.getAllRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const requests = await ServiceRequest.find(query)
      .populate('userId', 'name businessName')
      .populate('providerId', 'displayName')
      .populate('serviceId', 'title')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await ServiceRequest.countDocuments(query);
    res.json({ success: true, data: requests, total });
  } catch (err) { next(err); }
};

exports.getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('userId', 'name email')
      .populate('providerId', 'displayName')
      .sort('-createdAt').limit(100);
    res.json({ success: true, data: payments });
  } catch (err) { next(err); }
};

exports.updatePayoutStatus = async (req, res, next) => {
  try {
    const { payoutStatus } = req.body;
    if (!['pending', 'processed', 'failed'].includes(payoutStatus))
      return res.status(400).json({ success: false, message: 'Invalid payout status' });

    const payment = await Payment.findById(req.params.id);
    if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });
    if (payment.status !== 'paid') return res.status(400).json({ success: false, message: 'Only paid transactions can be paid out' });

    payment.payoutStatus = payoutStatus;
    payment.payoutProcessedAt = payoutStatus === 'processed' ? new Date() : undefined;
    await payment.save();

    const provider = await Provider.findById(payment.providerId).select('userId displayName');
    if (provider?.userId)
      await createNotification({ userId: provider.userId, type: 'payment_success', title: 'Payout Status Updated', message: `Your payout for ₹${payment.providerAmount} is marked ${payoutStatus}.`, link: '/provider/earnings', relatedId: payment._id });

    res.json({ success: true, data: payment });
  } catch (err) { next(err); }
};

exports.getAllServices = async (req, res, next) => {
  try {
    const { approvalStatus = 'pending', page = 1, limit = 50 } = req.query;
    const query = approvalStatus ? { approvalStatus } : {};
    const services = await Service.find(query)
      .populate('providerId', 'displayName qualification verificationStatus')
      .populate('categoryId', 'name slug')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await Service.countDocuments(query);
    res.json({ success: true, data: services, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.approveService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { approvalStatus: req.body.approvalStatus }, { new: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: service });
  } catch (err) { next(err); }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, data: users, total });
  } catch (err) { next(err); }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};
