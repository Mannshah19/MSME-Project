const Review = require('../models/Review');
const ServiceRequest = require('../models/ServiceRequest');
const Provider = require('../models/Provider');
const Service = require('../models/Service');

exports.submitReview = async (req, res, next) => {
  try {
    const { requestId, rating, comment, tags } = req.body;
    const request = await ServiceRequest.findById(requestId);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });
    if (request.status !== 'completed')
      return res.status(400).json({ success: false, message: 'Can only review completed services' });

    const review = await Review.create({ requestId, userId: req.user._id, providerId: request.providerId, serviceId: request.serviceId, rating, comment, tags });

    const allReviews = await Review.find({ providerId: request.providerId });
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Provider.findByIdAndUpdate(request.providerId, { 'ratingSummary.average': avg.toFixed(1), 'ratingSummary.count': allReviews.length });
    await Service.findByIdAndUpdate(request.serviceId, { 'ratingSummary.average': avg.toFixed(1), 'ratingSummary.count': allReviews.length });

    res.status(201).json({ success: true, data: review });
  } catch (err) { next(err); }
};

exports.getProviderReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ providerId: req.params.providerId, isVisible: true })
      .populate('userId', 'name businessName')
      .sort('-createdAt');
    res.json({ success: true, data: reviews });
  } catch (err) { next(err); }
};

exports.replyToReview = async (req, res, next) => {
  try {
    const provider = await Provider.findOne({ userId: req.user._id });
    const review = await Review.findOneAndUpdate({ _id: req.params.id, providerId: provider._id }, { providerReply: req.body.reply }, { new: true });
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (err) { next(err); }
};
