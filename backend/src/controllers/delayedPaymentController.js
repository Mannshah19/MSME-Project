const DelayedPayment = require('../models/DelayedPayment');
const ServiceRequest = require('../models/ServiceRequest');
const { createNotification } = require('../utils/notification');

exports.getMyDelayedPayments = async (req, res, next) => {
  try {
    const payments = await DelayedPayment.find({ userId: req.user._id }).sort({ dueDate: 1, createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (err) { next(err); }
};

exports.createDelayedPayment = async (req, res, next) => {
  try {
    const payment = await DelayedPayment.create({ userId: req.user._id, ...req.body });
    res.status(201).json({ success: true, data: payment });
  } catch (err) { next(err); }
};

exports.updateDelayedPayment = async (req, res, next) => {
  try {
    const payment = await DelayedPayment.findOne({ _id: req.params.id, userId: req.user._id });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found' });
    const allowed = ['buyerName', 'invoiceNumber', 'invoiceDate', 'dueDate', 'amount', 'paidAmount', 'status', 'notes'];
    allowed.forEach(key => { if (req.body[key] !== undefined) payment[key] = req.body[key]; });
    if (payment.paidAmount >= payment.amount) payment.status = 'paid';
    else if (payment.paidAmount > 0 && payment.status === 'paid') payment.status = 'partially_paid';
    await payment.save();
    res.json({ success: true, data: payment });
  } catch (err) { next(err); }
};

exports.deleteDelayedPayment = async (req, res, next) => {
  try {
    const payment = await DelayedPayment.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found' });
    res.json({ success: true, message: 'Payment record deleted' });
  } catch (err) { next(err); }
};

exports.sendDueReminders = async () => {
  const now = new Date();
  const horizon = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const reminderSince = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const invoices = await DelayedPayment.find({ status: { $ne: 'paid' }, dueDate: { $lte: horizon }, $or: [{ lastReminderAt: { $exists: false } }, { lastReminderAt: { $lte: reminderSince } }] });
  for (const invoice of invoices) {
    const overdue = invoice.dueDate < now;
    await createNotification({ userId: invoice.userId, type: 'request_update', title: overdue ? 'Invoice payment overdue' : 'Invoice payment due soon', message: `${invoice.invoiceNumber} from ${invoice.buyerName} has ${overdue ? 'passed its due date' : 'a due date within 7 days'}. Outstanding: ₹${Math.max(0, invoice.amount - invoice.paidAmount)}.`, link: '/dashboard/delayed-payments', relatedId: invoice._id });
    invoice.lastReminderAt = now;
    await invoice.save();
  }

  const requests = await ServiceRequest.find({ status: { $nin: ['completed', 'cancelled'] }, dueDate: { $lte: horizon, $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) }, $or: [{ lastReminderAt: { $exists: false } }, { lastReminderAt: { $lte: reminderSince } }] });
  for (const request of requests) {
    await createNotification({ userId: request.userId, type: 'request_update', title: 'Compliance deadline coming up', message: `${request.requestNumber} is due on ${request.dueDate.toLocaleDateString('en-IN')}. Open your workspace to review progress.`, link: `/requests/${request._id}`, relatedId: request._id });
    request.lastReminderAt = now;
    await request.save();
  }
  return invoices.length + requests.length;
};
