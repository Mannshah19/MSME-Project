const Message = require('../models/Message');
const ServiceRequest = require('../models/ServiceRequest');
const Provider = require('../models/Provider');
const { createNotification } = require('../utils/notification');

const getRequestAccess = async (requestId, user) => {
  const request = await ServiceRequest.findById(requestId);
  if (!request) return null;
  const provider = await Provider.findById(request.providerId);
  const isOwner = request.userId.toString() === user._id.toString();
  const isProvider = provider?.userId.toString() === user._id.toString();
  return isOwner || isProvider || user.role === 'admin' ? { request, provider, isOwner, isProvider } : false;
};

exports.getMessages = async (req, res, next) => {
  try {
    const access = await getRequestAccess(req.params.requestId, req.user);
    if (access === null) return res.status(404).json({ success: false, message: 'Request not found' });
    if (!access) return res.status(403).json({ success: false, message: 'Not authorized' });
    const messages = await Message.find({ requestId: req.params.requestId }).populate('senderId', 'name role').sort('createdAt').lean();
    await Message.updateMany({ requestId: req.params.requestId, senderId: { $ne: req.user._id }, readAt: null }, { readAt: new Date() });
    res.json({ success: true, data: messages });
  } catch (err) { next(err); }
};

exports.createMessage = async (req, res, next) => {
  try {
    const body = String(req.body.body || '').trim().slice(0, 2000);
    if (!body) return res.status(400).json({ success: false, message: 'Message cannot be empty' });
    const access = await getRequestAccess(req.params.requestId, req.user);
    if (access === null) return res.status(404).json({ success: false, message: 'Request not found' });
    if (!access) return res.status(403).json({ success: false, message: 'Not authorized' });
    const message = await Message.create({ requestId: req.params.requestId, senderId: req.user._id, senderRole: req.user.role, body });
    const recipientId = access.isOwner ? access.provider?.userId : access.request.userId;
    if (recipientId) await createNotification({ userId: recipientId, type: 'request_update', title: 'New workspace message', message: `${req.user.name} sent a message about ${access.request.requestNumber}`, link: `${req.user.role === 'provider' ? '/requests' : '/provider/requests'}/${access.request._id}`, relatedId: access.request._id });
    const populated = await Message.findById(message._id).populate('senderId', 'name role').lean();
    res.status(201).json({ success: true, data: populated });
  } catch (err) { next(err); }
};
