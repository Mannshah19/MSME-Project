const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  docType: { type: String, required: true },
  fileUrl: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: Number,
  mimeType: String,
  cloudinaryPublicId: String,
  verificationStatus: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 're_upload_requested'],
    default: 'pending',
  },
  remarks: String,
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt: Date,
  isDeliverable: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Document', documentSchema);
