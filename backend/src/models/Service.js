const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  providerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Provider', required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  pricingType: { type: String, enum: ['one_time', 'recurring'], required: true },
  price: { type: Number, required: true },
  billingCycle: { type: String, enum: ['monthly', 'quarterly', 'half_yearly', 'yearly'], default: null },
  requiredDocs: [{ docName: String, required: Boolean, description: String }],
  deliverables: [String],
  turnaroundDays: { type: Number, required: true },
  taskTemplate: [{ title: String, order: Number, description: String }],
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  isActive: { type: Boolean, default: true },
  razorpayPlanId: String,
  tags: [String],
  ratingSummary: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
  },
}, { timestamps: true });

serviceSchema.index({ categoryId: 1, pricingType: 1, price: 1 });
serviceSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Service', serviceSchema);
