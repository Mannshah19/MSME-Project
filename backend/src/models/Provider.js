const mongoose = require('mongoose');

const providerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  displayName: { type: String, required: true },
  qualification: { type: String, enum: ['CA', 'Accountant', 'GSTP', 'Consultant', 'CS', 'Advocate'], required: true },
  regNumber: { type: String },
  bio: { type: String, maxlength: 1000 },
  yearsOfExperience: { type: Number, default: 0 },
  specialisations: [{ type: String }],
  languages: [{ type: String }],
  city: String,
  state: String,
  documents: [{
    docType: { type: String },
    fileUrl: String,
    fileName: String,
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
    remarks: String,
  }],
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    bankName: String,
    accountHolderName: String,
  },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected', 'suspended'], default: 'pending' },
  verificationRemarks: String,
  ratingSummary: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },
  totalEarnings: { type: Number, default: 0 },
  withdrawableBalance: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Provider', providerSchema);
