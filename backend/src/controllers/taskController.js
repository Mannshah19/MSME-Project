const Task = require('../models/Task');
const ServiceRequest = require('../models/ServiceRequest');
const Provider = require('../models/Provider');
const { createNotification } = require('../utils/notification');

exports.getTasksByRequest = async (req, res, next) => {
  try {
    const tasks = await Task.find({ requestId: req.params.requestId }).sort('order');
    res.json({ success: true, data: tasks });
  } catch (err) { next(err); }
};

exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const request = await ServiceRequest.findById(task.requestId);
    const provider = await Provider.findById(request.providerId);
    if (provider?.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const { status, notes, deliverableUrl, deliverableFileName } = req.body;
    if (status) task.status = status;
    if (notes) task.notes = notes;
    if (deliverableUrl) task.deliverableUrl = deliverableUrl;
    if (deliverableFileName) task.deliverableFileName = deliverableFileName;
    if (status === 'completed') task.completedAt = new Date();
    await task.save();

    const allTasks = await Task.find({ requestId: task.requestId });
    const allDone = allTasks.every(t => t.status === 'completed');
    const anyInProgress = allTasks.some(t => t.status === 'in_progress');

    if (allDone) await ServiceRequest.findByIdAndUpdate(task.requestId, { status: 'completed', completedAt: new Date() });
    else if (anyInProgress) await ServiceRequest.findByIdAndUpdate(task.requestId, { status: 'filing_in_progress' });

    await createNotification({ userId: request.userId, type: 'task_update', title: 'Task Updated', message: `Task "${task.title}" is now ${status}`, link: `/requests/${task.requestId}`, relatedId: task.requestId });

    res.json({ success: true, data: task });
  } catch (err) { next(err); }
};

exports.addTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...req.body, requestId: req.params.requestId });
    res.status(201).json({ success: true, data: task });
  } catch (err) { next(err); }
};
