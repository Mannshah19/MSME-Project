const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const User = require('../models/User');
const ServiceRequest = require('../models/ServiceRequest');
const Subscription = require('../models/Subscription');
const WebhookEvent = require('../models/WebhookEvent');
const { createNotification } = require('../utils/notification');
const { ensureSubscriptionRequest, processSubscriptionCharge } = require('./subscriptionController');
const { sendEmail, emailTemplates } = require('../utils/email');

const sendPaymentConfirmation = async (payment) => {
  const user = await User.findById(payment.userId).select('name email');
  if (!user?.email) return;
  await sendEmail({ to: user.email, subject: 'Payment received - VyaparSetu', html: emailTemplates.paymentConfirmation(user.name, payment.amount, payment.gatewayPaymentId || payment._id) }).catch(() => {});
};

const markPaymentCaptured = async (payment, paymentId) => {
  if (!payment || payment.status === 'paid') return payment;

  const updated = await Payment.findByIdAndUpdate(payment._id, {
    gatewayPaymentId: paymentId || payment.gatewayPaymentId,
    status: 'paid',
    paidAt: new Date(),
  }, { new: true });

  if (updated.requestId)
    await ServiceRequest.findByIdAndUpdate(updated.requestId, { status: 'payment_done' });
  if (updated.subscriptionId) {
    await Subscription.findByIdAndUpdate(updated.subscriptionId, { status: 'active', autoRenew: true });
    const subscription = await Subscription.findById(updated.subscriptionId).populate('serviceId');
    if (subscription) {
      const request = await ensureSubscriptionRequest(subscription, subscription.nextBillingDate);
      if (!updated.requestId) {
        updated.requestId = request._id;
        await updated.save();
      }
    }
  }

  await sendPaymentConfirmation(updated);

  return updated;
};

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (req, res, next) => {
  try {
    const { requestId, subscriptionId } = req.body;
    let amount, entityId, providerId, razorpaySubscriptionId;

    if ((requestId && subscriptionId) || (!requestId && !subscriptionId))
      return res.status(400).json({ success: false, message: 'Provide exactly one request or subscription' });

    if (requestId) {
      const request = await ServiceRequest.findById(requestId);
      if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
      if (request.userId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
      amount = request.totalAmount;
      entityId = requestId;
      providerId = request.providerId;
    } else if (subscriptionId) {
      const sub = await Subscription.findById(subscriptionId);
      if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
      if (sub.userId.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
      if (!sub.razorpaySubscriptionId) return res.status(400).json({ success: false, message: 'Razorpay subscription is not ready' });
      amount = sub.amount;
      entityId = subscriptionId;
      providerId = sub.providerId;
      razorpaySubscriptionId = sub.razorpaySubscriptionId;
    }

    const amountInPaise = Math.round(Number(amount) * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100)
      return res.status(400).json({ success: false, message: 'Payment amount must be at least ₹1' });

    let order = null;
    if (!razorpaySubscriptionId) {
      try {
        order = await razorpay.orders.create({ amount: amountInPaise, currency: 'INR', receipt: `rcpt_${entityId}` });
      } catch (err) {
        if (err.statusCode === 401 || err.status === 401)
          return res.status(401).json({ success: false, message: 'Razorpay authentication failed' });
        return res.status(500).json({ success: false, message: 'Could not create Razorpay order' });
      }
    }

    const payment = await Payment.create({
      requestId: requestId || null,
      subscriptionId: subscriptionId || null,
      userId: req.user._id,
      providerId,
      gatewayOrderId: order?.id,
      amount,
      commissionAmount: (amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100,
      providerAmount: amount - (amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100,
    });

    res.json({ success: true, data: {
      orderId: order?.id,
      subscriptionId: razorpaySubscriptionId,
      amount: order?.amount || amountInPaise,
      currency: order?.currency || 'INR',
      paymentId: payment._id,
    } });
  } catch (err) { next(err); }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_subscription_id, razorpay_payment_id, razorpay_signature, paymentId } = req.body;
    if ((!razorpay_order_id && !razorpay_subscription_id) || !razorpay_payment_id || !razorpay_signature || !paymentId)
      return res.status(400).json({ success: false, message: 'Payment verification fields are required' });

    const paymentRecord = await Payment.findOne({ _id: paymentId, userId: req.user._id });
    const subscriptionMatches = paymentRecord?.subscriptionId && razorpay_subscription_id;
    const orderMatches = paymentRecord?.gatewayOrderId && paymentRecord.gatewayOrderId === razorpay_order_id;
    if (!paymentRecord || (!orderMatches && !subscriptionMatches))
      return res.status(404).json({ success: false, message: 'Payment order not found' });

    let signaturePayload = `${razorpay_order_id}|${razorpay_payment_id}`;
    if (razorpay_subscription_id) {
      const subscription = await Subscription.findOne({ _id: paymentRecord.subscriptionId, razorpaySubscriptionId: razorpay_subscription_id });
      if (!subscription) return res.status(404).json({ success: false, message: 'Razorpay subscription not found' });
      signaturePayload = `${razorpay_payment_id}|${razorpay_subscription_id}`;
    }

    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(signaturePayload).digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(razorpay_signature, 'hex');
    if (receivedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, receivedBuffer))
      return res.status(400).json({ success: false, message: 'Payment verification failed' });

    const wasAlreadyPaid = paymentRecord.status === 'paid';
    const payment = await Payment.findByIdAndUpdate(paymentId, {
      gatewayPaymentId: razorpay_payment_id,
      gatewaySignature: razorpay_signature,
      status: 'paid',
      paidAt: new Date(),
    }, { new: true });

    if (payment.requestId)
      await ServiceRequest.findByIdAndUpdate(payment.requestId, { status: 'payment_done' });
    if (payment.subscriptionId) {
      await Subscription.findByIdAndUpdate(payment.subscriptionId, { status: 'active', autoRenew: true });
      const subscription = await Subscription.findById(payment.subscriptionId).populate('serviceId');
      if (subscription) {
        const request = await ensureSubscriptionRequest(subscription, subscription.nextBillingDate);
        if (!payment.requestId) {
          payment.requestId = request._id;
          await payment.save();
        }
      }
    }

    if (!wasAlreadyPaid) await sendPaymentConfirmation(payment);

    await createNotification({ userId: req.user._id, type: 'payment_success', title: 'Payment Successful', message: `Payment of ₹${payment.amount} confirmed. Please upload your documents.`, link: payment.requestId ? `/requests/${payment.requestId}` : `/subscriptions`, relatedId: payment._id });

    res.json({ success: true, data: payment });
  } catch (err) { next(err); }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate('requestId', 'requestNumber status')
      .sort('-createdAt');
    res.json({ success: true, data: payments });
  } catch (err) { next(err); }
};

exports.handleWebhook = async (req, res, next) => {
  try {
    const signature = req.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!signature || !webhookSecret || !req.rawBody)
      return res.status(400).json({ success: false, message: 'Webhook verification data is missing' });

    const expectedSignature = crypto.createHmac('sha256', webhookSecret)
      .update(req.rawBody)
      .digest('hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(signature, 'hex');
    if (receivedBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(expectedBuffer, receivedBuffer))
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });

    const event = req.body?.event;
    const eventId = req.get('x-razorpay-event-id');
    let webhookRecord = null;
    if (eventId) {
      const existingEvent = await WebhookEvent.findOne({ eventId });
      if (existingEvent?.processed) return res.json({ success: true, duplicate: true });
      try {
        webhookRecord = existingEvent || await WebhookEvent.create({ eventId, event });
      } catch (err) {
        if (err.code === 11000) webhookRecord = await WebhookEvent.findOne({ eventId });
        else throw err;
      }
    }
    const paymentEntity = req.body?.payload?.payment?.entity;
    const subscriptionEntity = req.body?.payload?.subscription?.entity;
    const orderId = paymentEntity?.order_id;
    if (orderId && ['payment.captured', 'order.paid'].includes(event)) {
      const payment = await Payment.findOne({ gatewayOrderId: orderId });
      await markPaymentCaptured(payment, paymentEntity?.id);
    }
    if (orderId && event === 'payment.failed')
      await Payment.findOneAndUpdate({ gatewayOrderId: orderId, status: { $ne: 'paid' } }, { status: 'failed' });

    if (subscriptionEntity?.id) {
      const subscriptionStatus = {
        'subscription.activated': 'active',
        'subscription.charged': 'active',
        'subscription.pending': 'paused',
        'subscription.halted': 'expired',
        'subscription.paused': 'paused',
        'subscription.resumed': 'active',
        'subscription.cancelled': 'cancelled',
      }[event];
      if (subscriptionStatus)
        await Subscription.findOneAndUpdate({ razorpaySubscriptionId: subscriptionEntity.id }, { status: subscriptionStatus, autoRenew: subscriptionStatus === 'active' });
      if (event === 'subscription.charged')
        await processSubscriptionCharge({ subscriptionEntity, paymentEntity });
    }

    if (webhookRecord) {
      webhookRecord.processed = true;
      await webhookRecord.save();
    }

    res.json({ success: true });
  } catch (err) { next(err); }
};
