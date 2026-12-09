const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true, index: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['user', 'provider', 'admin'], required: true },
  body: { type: String, required: true, maxlength: 2000, trim: true },
  readAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
