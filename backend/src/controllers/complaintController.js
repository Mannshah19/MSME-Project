const Complaint = require('../models/Complaint');
const Payment = require('../models/Payment');
const { createNotification } = require('../utils/notification');

exports.raiseComplaint = async (req, res, next) => {
  try {
    const complaint = await Complaint.create({ raisedBy: req.user._id, ...req.body });
    res.status(201).json({ success: true, data: complaint });
  } catch (err) { next(err); }
};

exports.getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ raisedBy: req.user._id })
      .populate('requestId', 'requestNumber status')
      .sort('-createdAt');
    res.json({ success: true, data: complaints });
  } catch (err) { next(err); }
};

exports.getAllComplaints = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const complaints = await Complaint.find(query)
      .populate('raisedBy', 'name email businessName')
      .populate('requestId', 'requestNumber totalAmount')
      .sort('-createdAt');
    res.json({ success: true, data: complaints });
  } catch (err) { next(err); }
};

exports.resolveComplaint = async (req, res, next) => {
  try {
    const { resolution, refundAmount } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, {
      status: 'resolved',
      resolution,
      resolvedBy: req.user._id,
      resolvedAt: new Date(),
      refundTriggered: !!refundAmount,
      refundAmount: refundAmount || 0,
    }, { new: true });

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    if (refundAmount) {
      await Payment.findOneAndUpdate({ requestId: complaint.requestId }, { status: 'refunded', refundAmount, refundReason: resolution, refundedAt: new Date() });
    }

    res.json({ success: true, data: complaint });

    void createNotification({
      userId: complaint.raisedBy,
      type: 'complaint_update',
      title: 'Complaint Resolved',
      message: `Your complaint has been resolved. ${resolution}`,
      link: `/complaints/${complaint._id}`,
      relatedId: complaint._id,
      emailSubject: 'Complaint Resolved - VyaparSetu',
      emailHtml: `<h2>Complaint Resolved</h2><p>Your complaint has been resolved.</p><p><strong>Resolution:</strong> ${resolution}</p>`,
    });
  } catch (err) { next(err); }
};
