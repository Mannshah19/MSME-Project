const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest', required: true },
  title: { type: String, required: true },
  description: String,
  order: { type: Number, required: true },
  status: { type: String, enum: ['todo', 'in_progress', 'completed', 'blocked'], default: 'todo' },
  deliverableUrl: String,
  deliverableFileName: String,
  notes: String,
  completedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
