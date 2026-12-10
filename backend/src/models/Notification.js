const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: {
    type: String,
    enum: ['request_update', 'document_verified', 'document_rejected', 'task_update', 'payment_success', 'subscription_renewal', 'complaint_update', 'provider_verified', 'new_request', 'service_update', 'account_update'],
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: String,
  isRead: { type: Boolean, default: false },
  relatedId: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
