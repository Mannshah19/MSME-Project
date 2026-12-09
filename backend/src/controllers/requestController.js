const ServiceRequest = require('../models/ServiceRequest');
const Service = require('../models/Service');
const Task = require('../models/Task');
const Document = require('../models/Document');
const Provider = require('../models/Provider');
const { createNotification } = require('../utils/notification');
const { sendEmail, emailTemplates } = require('../utils/email');

exports.createRequest = async (req, res, next) => {
  try {
    const { serviceId, providerId, notes, dueDate } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    if (!service.isActive) return res.status(400).json({ success: false, message: 'This service is no longer available' });
    if (providerId && service.providerId.toString() !== providerId.toString())
      return res.status(400).json({ success: false, message: 'Provider does not offer this service' });

    const selectedProviderId = service.providerId;

    const commissionAmount = (service.price * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100;
    const request = await ServiceRequest.create({
      userId: req.user._id,
      providerId: selectedProviderId,
      serviceId,
      dueDate,
      notes,
      totalAmount: service.price,
      commissionAmount,
      providerAmount: service.price - commissionAmount,
      status: 'pending_payment',
    });

    if (service.taskTemplate?.length) {
      await Task.insertMany(service.taskTemplate.map(t => ({ requestId: request._id, title: t.title, order: t.order, description: t.description })));
    }

    await createNotification({ userId: req.user._id, type: 'request_update', title: 'Request Created', message: `Your request ${request.requestNumber} has been created. Complete payment to proceed.`, link: `/requests/${request._id}`, relatedId: request._id });

    const provider = await Provider.findById(selectedProviderId).populate('userId', 'email name');
    if (provider?.userId) {
      await createNotification({ userId: provider.userId._id, type: 'new_request', title: 'New Service Request', message: `You have a new request for ${service.title}`, link: `/provider/requests/${request._id}`, relatedId: request._id });
    }

    res.status(201).json({ success: true, data: request });
  } catch (err) { next(err); }
};

exports.getMyRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user._id };
    if (status) query.status = status;

    const total = await ServiceRequest.countDocuments(query);
    const requests = await ServiceRequest.find(query)
      .populate('serviceId', 'title pricingType billingCycle')
      .populate('providerId', 'displayName qualification ratingSummary')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: requests, total });
  } catch (err) { next(err); }
};

exports.getRequestById = async (req, res, next) => {
  try {
    const request = await ServiceRequest.findById(req.params.id)
      .populate('serviceId')
      .populate('providerId', 'displayName qualification ratingSummary bio')
      .populate('userId', 'name email businessName gstin');

    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const isOwner = request.userId._id.toString() === req.user._id.toString();
    const provider = await Provider.findById(request.providerId._id);
    const isProvider = provider?.userId.toString() === req.user._id.toString();
    if (!isOwner && !isProvider && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const tasks = await Task.find({ requestId: request._id }).sort('order');
    const clientDocuments = await Document.find({ requestId: request._id, isDeliverable: false });
    const documentsVerified = clientDocuments.length && clientDocuments.every(item => item.verificationStatus === 'verified');
    if (request.status !== 'completed' && tasks.length && tasks.every(task => task.status === 'completed') && documentsVerified) {
      request.status = 'completed';
      request.completedAt = new Date();
      await request.save();
    }
    res.json({ success: true, data: { ...request.toObject(), tasks } });
  } catch (err) { next(err); }
};

exports.updateRequestStatus = async (req, res, next) => {
  try {
    const existing = await ServiceRequest.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Request not found' });
    const provider = await Provider.findById(existing.providerId);
    const isOwner = existing.userId.toString() === req.user._id.toString();
    const isProvider = provider?.userId.toString() === req.user._id.toString();
    if (!isOwner && !isProvider && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });
    const request = await ServiceRequest.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    await createNotification({ userId: request.userId, type: 'request_update', title: 'Request Status Updated', message: `Your request ${request.requestNumber} status changed to ${req.body.status}`, link: `/requests/${request._id}`, relatedId: request._id });

    if (req.body.status === 'completed') {
      request.completedAt = new Date();
      await request.save();
      await sendEmail({ to: req.user.email, subject: 'Service Completed - VyaparSetu', html: emailTemplates.taskCompleted(request.requestNumber) }).catch(() => {});
    }

    res.json({ success: true, data: request });
  } catch (err) { next(err); }
};
