const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
  subject: { type: String, required: true },
  description: { type: String, required: true },
  attachments: [{ fileUrl: String, fileName: String }],
  status: { type: String, enum: ['open', 'under_review', 'resolved', 'closed'], default: 'open' },
  resolution: String,
  resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedAt: Date,
  refundTriggered: { type: Boolean, default: false },
  refundAmount: Number,
}, { timestamps: true });

module.exports = mongoose.model('Complaint', complaintSchema);
