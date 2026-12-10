const Service = require('../models/Service');
const Provider = require('../models/Provider');

exports.getMyServices = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });
    const services = await Service.find({ providerId: provider._id })
      .populate('categoryId', 'name slug')
      .sort('-createdAt');
    res.json({ success: true, data: services, total: services.length });
  } catch (err) { next(err); }
};

exports.getRecommendedServices = async (req, res, next) => {
  try {
    const user = req.user;
    const services = await Service.find({ approvalStatus: 'approved', isActive: true })
      .populate('providerId', 'displayName qualification ratingSummary verificationStatus city state')
      .populate('categoryId', 'name slug')
      .limit(80)
      .lean();
    const profile = `${user.businessType || ''} ${user.gstin ? 'gst registered' : 'gst pending'} ${user.udyamNumber ? 'udyam registered' : 'udyam pending'}`.toLowerCase();
    const scored = services.map((service) => {
      const haystack = `${service.title} ${service.description} ${(service.tags || []).join(' ')} ${service.categoryId?.name || ''}`.toLowerCase();
      let score = service.ratingSummary?.average || 0;
      if (!user.gstin && /(gst|indirect tax|registration)/.test(haystack)) score += 5;
      if (!user.udyamNumber && /udyam|msme/.test(haystack)) score += 4;
      if (['pvt_ltd', 'llp'].includes(user.businessType) && /(roc|company|annual compliance|corporate)/.test(haystack)) score += 5;
      if (user.businessType === 'proprietorship' && /(bookkeeping|itr|income tax|tds)/.test(haystack)) score += 3;
      if (profile.includes('gst registered') && /gst registration/.test(haystack)) score -= 2;
      return { ...service, recommendationScore: score };
    }).sort((a, b) => b.recommendationScore - a.recommendationScore).slice(0, 6);
    res.json({ success: true, data: scored });
  } catch (err) { next(err); }
};

exports.getServices = async (req, res, next) => {
  try {
    const { category, providerId, pricingType, minPrice, maxPrice, search, sort = '-createdAt', page = 1, limit = 12, approvalStatus } = req.query;
    const query = { approvalStatus: approvalStatus || 'approved', isActive: true };

    if (category) query.categoryId = category;
    if (providerId) query.providerId = providerId;
    if (pricingType) query.pricingType = pricingType;
    if (minPrice || maxPrice) query.price = { ...(minPrice && { $gte: Number(minPrice) }), ...(maxPrice && { $lte: Number(maxPrice) }) };
    if (search) query.$text = { $search: search };

    const total = await Service.countDocuments(query);
    const services = await Service.find(query)
      .populate('providerId', 'displayName qualification ratingSummary verificationStatus city state')
      .populate('categoryId', 'name slug icon')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: services, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

exports.getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('providerId', 'displayName qualification ratingSummary verificationStatus bio yearsOfExperience specialisations city state')
      .populate('categoryId', 'name slug icon defaultDocChecklist');
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: service });
  } catch (err) { next(err); }
};

exports.createService = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider || provider.verificationStatus !== 'verified') {
      return res.status(403).json({ success: false, message: 'Only verified providers can create services' });
    }
    const { title, description, categoryId, pricingType, price, billingCycle, turnaroundDays } = req.body;
    if (!title?.trim() || !description?.trim() || !categoryId || !pricingType || !Number.isFinite(Number(price)) || Number(price) <= 0 || !Number.isFinite(Number(turnaroundDays)) || Number(turnaroundDays) <= 0)
      return res.status(400).json({ success: false, message: 'Complete the service details with a valid price and turnaround time' });
    if (pricingType === 'recurring' && !['monthly', 'quarterly', 'half_yearly', 'yearly'].includes(billingCycle))
      return res.status(400).json({ success: false, message: 'Select a valid billing cycle for recurring services' });

    const service = await Service.create({
      ...req.body,
      title: title.trim(),
      description: description.trim(),
      price: Number(price),
      turnaroundDays: Number(turnaroundDays),
      providerId: provider._id,
      approvalStatus: 'pending',
    });
    res.status(201).json({ success: true, data: service });
  } catch (err) { next(err); }
};

exports.updateService = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider profile not found' });
    const service = await Service.findOne({ _id: req.params.id, providerId: provider._id });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found or not owned by you' });

    Object.assign(service, req.body);
    await service.save();
    res.json({ success: true, data: service });
  } catch (err) { next(err); }
};

exports.deleteService = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    const service = await Service.findOneAndUpdate({ _id: req.params.id, providerId: provider._id }, { isActive: false }, { new: true });
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, message: 'Service deactivated' });
  } catch (err) { next(err); }
};
