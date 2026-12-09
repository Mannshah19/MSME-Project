const Subscription = require('../models/Subscription');
const Service = require('../models/Service');
const ServiceRequest = require('../models/ServiceRequest');
const Task = require('../models/Task');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Razorpay = require('razorpay');
const { createNotification } = require('../utils/notification');
const { sendEmail, emailTemplates } = require('../utils/email');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const billingPlan = {
  monthly: { period: 'monthly', interval: 1, totalCount: 120 },
  quarterly: { period: 'monthly', interval: 3, totalCount: 40 },
  half_yearly: { period: 'monthly', interval: 6, totalCount: 20 },
  yearly: { period: 'yearly', interval: 1, totalCount: 10 },
};

const getNextBillingDate = (cycle) => {
  const d = new Date();
  if (cycle === 'monthly') d.setMonth(d.getMonth() + 1);
  else if (cycle === 'quarterly') d.setMonth(d.getMonth() + 3);
  else if (cycle === 'half_yearly') d.setMonth(d.getMonth() + 6);
  else if (cycle === 'yearly') d.setFullYear(d.getFullYear() + 1);
  return d;
};

const createSubscriptionRequest = async (subscription, dueDate, reuseExisting = true) => {
  const service = subscription.serviceId?._id ? subscription.serviceId : await Service.findById(subscription.serviceId);
  if (!service) throw new Error('Subscription service not found');

  if (reuseExisting) {
    const existingRequest = await ServiceRequest.findOne({ subscriptionId: subscription._id }).sort('-createdAt');
    if (existingRequest) return existingRequest;
  }

  const commissionAmount = (subscription.amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100;
  const request = await ServiceRequest.create({
    userId: subscription.userId,
    providerId: subscription.providerId,
    serviceId: service._id,
    subscriptionId: subscription._id,
    totalAmount: subscription.amount,
    commissionAmount,
    providerAmount: subscription.amount - commissionAmount,
    status: 'payment_done',
    dueDate,
  });

  if (service.taskTemplate?.length)
    await Task.insertMany(service.taskTemplate.map(t => ({ requestId: request._id, title: t.title, order: t.order, description: t.description })));

  await createNotification({ userId: subscription.userId, type: 'subscription_renewal', title: 'Subscription Request Ready', message: `Your subscription request ${request.requestNumber} is ready for documents.`, link: `/requests/${request._id}`, relatedId: request._id });
  return request;
};

exports.ensureSubscriptionRequest = createSubscriptionRequest;

exports.processSubscriptionCharge = async ({ subscriptionEntity, paymentEntity }) => {
  const subscription = await Subscription.findOne({ razorpaySubscriptionId: subscriptionEntity.id }).populate('serviceId');
  if (!subscription) return null;

  const paymentId = paymentEntity?.id;
  let payment = paymentId ? await Payment.findOne({ gatewayPaymentId: paymentId }) : null;
  const initialPayment = !payment && await Payment.findOne({ subscriptionId: subscription._id, status: 'created' }).sort('createdAt');
  let shouldSendEmail = false;

  if (initialPayment) {
    shouldSendEmail = true;
    payment = initialPayment;
    payment.gatewayPaymentId = paymentId || payment.gatewayPaymentId;
    payment.status = 'paid';
    payment.paidAt = new Date();
    await payment.save();
    const request = await createSubscriptionRequest(subscription, subscription.nextBillingDate, false);
    payment.requestId = request._id;
    await payment.save();
  } else if (!payment) {
    shouldSendEmail = true;
    payment = await Payment.create({
      subscriptionId: subscription._id,
      userId: subscription.userId,
      providerId: subscription.providerId,
      gatewayPaymentId: paymentId,
      amount: subscription.amount,
      commissionAmount: (subscription.amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100,
      providerAmount: subscription.amount - (subscription.amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100,
      status: 'paid',
      paidAt: new Date(),
    });
    const request = await createSubscriptionRequest(subscription, subscription.nextBillingDate);
    payment.requestId = request._id;
    await payment.save();
    subscription.nextBillingDate = getNextBillingDate(subscription.billingCycle);
    subscription.completedCycles += 1;
  }

  const user = await User.findById(subscription.userId).select('name email');
  if (shouldSendEmail && user?.email && payment?.gatewayPaymentId)
    await sendEmail({ to: user.email, subject: 'Subscription payment received - VyaparSetu', html: emailTemplates.paymentConfirmation(user.name, subscription.amount, payment.gatewayPaymentId) }).catch(() => {});

  subscription.status = 'active';
  subscription.autoRenew = true;
  await subscription.save();
  return payment;
};

exports.createSubscription = async (req, res, next) => {
  try {
    const { serviceId, providerId, billingCycle } = req.body;
    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });
    if (service.pricingType !== 'recurring') return res.status(400).json({ success: false, message: 'This service is not recurring' });
    if (providerId && service.providerId.toString() !== providerId.toString()) return res.status(400).json({ success: false, message: 'Provider does not offer this service' });

    const plan = billingPlan[billingCycle];
    if (!plan) return res.status(400).json({ success: false, message: 'Select a valid billing cycle' });

    let planId = service.razorpayPlanId;
    if (!planId) {
      const createdPlan = await razorpay.plans.create({
        period: plan.period,
        interval: plan.interval,
        item: {
          name: service.title,
          amount: Math.round(service.price * 100),
          currency: 'INR',
          description: service.description.slice(0, 255),
        },
        notes: { serviceId: service._id.toString() },
      });
      planId = createdPlan.id;
      service.razorpayPlanId = planId;
      await service.save();
    }

    const razorpaySubscription = await razorpay.subscriptions.create({
      plan_id: planId,
      total_count: plan.totalCount,
      customer_notify: 1,
      notes: { serviceId: service._id.toString(), userId: req.user._id.toString() },
    });

    const subscription = await Subscription.create({
      userId: req.user._id,
      providerId: service.providerId,
      serviceId,
      billingCycle,
      amount: service.price,
      nextBillingDate: getNextBillingDate(billingCycle),
      status: 'pending',
      razorpaySubscriptionId: razorpaySubscription.id,
      totalCycles: plan.totalCount,
    });

    res.status(201).json({ success: true, data: { ...subscription.toObject(), razorpaySubscriptionId: razorpaySubscription.id } });
  } catch (err) {
    if (err.statusCode === 401 || err.status === 401)
      return res.status(502).json({ success: false, message: 'Razorpay recurring payments are unavailable for this account' });
    if (err.statusCode === 400 && err.error?.description)
      return res.status(502).json({ success: false, message: err.error.description });
    next(err);
  }
};

exports.getMySubscriptions = async (req, res, next) => {
  try {
    const subs = await Subscription.find({ userId: req.user._id })
      .populate('serviceId', 'title pricingType')
      .populate('providerId', 'displayName qualification')
      .sort('-createdAt');
    res.json({ success: true, data: subs });
  } catch (err) { next(err); }
};

exports.updateSubscriptionStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'paused', 'cancelled'].includes(status))
      return res.status(400).json({ success: false, message: 'Invalid subscription status' });

    const sub = await Subscription.findOne({ _id: req.params.id, userId: req.user._id });
    if (!sub) return res.status(404).json({ success: false, message: 'Subscription not found' });
    if (sub.status === 'cancelled')
      return res.status(400).json({ success: false, message: 'Cancelled subscriptions cannot be changed' });

    if (sub.razorpaySubscriptionId) {
      if (status === 'paused') await razorpay.subscriptions.pause(sub.razorpaySubscriptionId, { pause_at: 'now' });
      if (status === 'active') await razorpay.subscriptions.resume(sub.razorpaySubscriptionId, { resume_at: 'now' });
      if (status === 'cancelled') await razorpay.subscriptions.cancel(sub.razorpaySubscriptionId, false);
    }

    sub.status = status;
    sub.autoRenew = status === 'active';
    if (status === 'cancelled') sub.endDate = new Date();
    await sub.save();

    res.json({ success: true, data: sub });
  } catch (err) { next(err); }
};

exports.renewSubscription = async (subscriptionId) => {
  const sub = await Subscription.findById(subscriptionId).populate('serviceId');
  if (!sub || sub.status !== 'active') return;

  const commissionAmount = (sub.amount * Number(process.env.PLATFORM_COMMISSION_PERCENT || 10)) / 100;
  const request = await ServiceRequest.create({
    userId: sub.userId,
    providerId: sub.providerId,
    serviceId: sub.serviceId._id,
    subscriptionId: sub._id,
    totalAmount: sub.amount,
    commissionAmount,
    providerAmount: sub.amount - commissionAmount,
    status: 'pending_payment',
    dueDate: sub.nextBillingDate,
  });

  if (sub.serviceId.taskTemplate?.length)
    await Task.insertMany(sub.serviceId.taskTemplate.map(t => ({ requestId: request._id, title: t.title, order: t.order, description: t.description })));

  sub.nextBillingDate = getNextBillingDate(sub.billingCycle);
  sub.completedCycles += 1;
  await sub.save();

  await createNotification({ userId: sub.userId, type: 'subscription_renewal', title: 'Subscription Renewed', message: `Your subscription has been renewed. New request ${request.requestNumber} created.`, link: `/requests/${request._id}`, relatedId: request._id });
};

exports.renewDueSubscriptions = async () => {
  const due = await Subscription.find({ status: 'active', razorpaySubscriptionId: { $exists: false }, nextBillingDate: { $lte: new Date() } }).select('_id');
  for (const subscription of due) await exports.renewSubscription(subscription._id);
  return due.length;
};
