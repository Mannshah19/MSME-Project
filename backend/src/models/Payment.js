const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  gatewayOrderId: String,
  gatewayPaymentId: String,
  gatewaySignature: String,
  amount: { type: Number, required: true },
  commissionAmount: { type: Number, default: 0 },
  providerAmount: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['created', 'paid', 'failed', 'refunded', 'partially_refunded'], default: 'created' },
  refundAmount: { type: Number, default: 0 },
  refundReason: String,
  refundedAt: Date,
  paidAt: Date,
  payoutStatus: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
  payoutProcessedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
