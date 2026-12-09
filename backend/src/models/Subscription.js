const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  billingCycle: { type: String, enum: ['monthly', 'quarterly', 'half_yearly', 'yearly'], required: true },
  amount: { type: Number, required: true },
  nextBillingDate: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'active', 'paused', 'cancelled', 'expired'], default: 'pending' },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  autoRenew: { type: Boolean, default: true },
  razorpaySubscriptionId: String,
  totalCycles: { type: Number, default: 0 },
  completedCycles: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
