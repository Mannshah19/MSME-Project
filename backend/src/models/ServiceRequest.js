const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const serviceRequestSchema = new mongoose.Schema({
  requestNumber: { type: String, unique: true, default: () => `REQ-${uuidv4().slice(0, 8).toUpperCase()}` },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription', default: null },
  dueDate: Date,
  totalAmount: { type: Number, required: true },
  commissionAmount: { type: Number, default: 0 },
  providerAmount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending_payment', 'payment_done', 'documents_pending', 'documents_uploaded', 'under_review', 'filing_in_progress', 'completed', 'cancelled', 'disputed'],
    default: 'pending_payment',
  },
  notes: String,
  completedAt: Date,
  cancelledAt: Date,
  cancellationReason: String,
  lastReminderAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
