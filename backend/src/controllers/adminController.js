const User = require('../models/User');
const Provider = require('../models/Provider');
const ServiceRequest = require('../models/ServiceRequest');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');
const Service = require('../models/Service');
const { emailTemplates } = require('../utils/email');
const { createNotification } = require('../utils/notification');

const dispatchUserUpdate = ({ userId, email, subject, html, type, title, message, link, relatedId }) => {
  void createNotification({ userId, type, title, message, link, relatedId, emailSubject: subject, emailHtml: html });
};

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
    const provider = await Provider.findByIdAndUpdate(req.params.id, { verificationStatus, verificationRemarks }, { new: true });
    if (!provider) return res.status(404).json({ success: false, message: 'Provider not found' });

    res.json({ success: true, data: provider });

    void Provider.findById(provider._id).populate('userId', 'name email').then((updatedProvider) => {
      if (!updatedProvider?.userId) return;
      const isVerified = verificationStatus === 'verified';
      const isRejected = verificationStatus === 'rejected';
      const isSuspended = verificationStatus === 'suspended';
      dispatchUserUpdate({
        userId: updatedProvider.userId._id,
        email: updatedProvider.userId.email,
        subject: isVerified ? 'Profile Verified - VyaparSetu' : 'Profile Status Update - VyaparSetu',
        html: isVerified
          ? emailTemplates.providerVerified(updatedProvider.userId.name)
          : isRejected
            ? emailTemplates.providerRejected(updatedProvider.userId.name, verificationRemarks)
            : emailTemplates.providerSuspended(updatedProvider.userId.name),
        type: 'provider_verified',
        title: isVerified ? 'Profile Verified!' : 'Profile Verification Update',
        message: isVerified
          ? 'Your professional profile has been verified. You can now receive client requests.'
          : isRejected
            ? `Your profile verification was not approved. Reason: ${verificationRemarks || 'Please review your details.'}`
            : 'Your professional profile has been suspended by the admin team.',
        link: isVerified ? '/provider/dashboard' : '/provider/profile',
        relatedId: provider._id,
      });
    }).catch((err) => console.error('Provider notification lookup failed:', err.message));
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
    res.json({ success: true, data: payment });

    if (provider?.userId) {
      void createNotification({ userId: provider.userId, type: 'payment_success', title: 'Payout Status Updated', message: `Your payout for ₹${payment.providerAmount} is marked ${payoutStatus}.`, link: '/provider/earnings', relatedId: payment._id });
    }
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

    void Service.findById(service._id).populate({ path: 'providerId', populate: { path: 'userId', select: 'name email' } }).then((updatedService) => {
      const user = updatedService?.providerId?.userId;
      if (!user) return;
      const isApproved = req.body.approvalStatus === 'approved';
      dispatchUserUpdate({
        userId: user._id,
        email: user.email,
        subject: isApproved ? 'Service Approved - VyaparSetu' : 'Service Review Update - VyaparSetu',
        html: isApproved
          ? emailTemplates.serviceApproved(user.name, updatedService.title)
          : emailTemplates.serviceRejected(user.name, updatedService.title),
        type: 'service_update',
        title: isApproved ? 'Service Approved' : 'Service Needs Updates',
        message: isApproved
          ? `${updatedService.title} is now visible in the marketplace.`
          : `${updatedService.title} was not approved. Please review and update it.`,
        link: '/provider/services',
        relatedId: updatedService._id,
      });
    }).catch((err) => console.error('Service notification lookup failed:', err.message));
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

    dispatchUserUpdate({
      userId: user._id,
      email: user.email,
      subject: 'Account Status Update - VyaparSetu',
      html: emailTemplates.accountStatusChanged(user.name, user.isActive),
      type: 'account_update',
      title: user.isActive ? 'Account Reactivated' : 'Account Suspended',
      message: user.isActive ? 'Your account is active again.' : 'Your account has been temporarily suspended.',
      link: '/dashboard',
      relatedId: user._id,
    });
  } catch (err) { next(err); }
};
