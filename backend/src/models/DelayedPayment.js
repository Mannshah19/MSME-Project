const mongoose = require('mongoose');

const delayedPaymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  buyerName: { type: String, required: true, trim: true },
  invoiceNumber: { type: String, required: true, trim: true },
  invoiceDate: Date,
  dueDate: { type: Date, required: true },
  amount: { type: Number, required: true, min: 0 },
  paidAmount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ['open', 'partially_paid', 'paid', 'disputed'], default: 'open' },
  notes: String,
  lastReminderAt: Date,
}, { timestamps: true });

delayedPaymentSchema.index({ userId: 1, dueDate: 1 });
module.exports = mongoose.model('DelayedPayment', delayedPaymentSchema);
