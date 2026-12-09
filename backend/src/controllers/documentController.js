const Document = require('../models/Document');
const ServiceRequest = require('../models/ServiceRequest');
const Provider = require('../models/Provider');
const Task = require('../models/Task');
const { createNotification } = require('../utils/notification');
const { sendEmail, emailTemplates } = require('../utils/email');

const getFileUrl = (req, file) => file.path.startsWith('http')
  ? file.path
  : `${req.protocol}://${req.get('host')}/uploads/documents/${file.filename}`;

exports.uploadDocuments = async (req, res, next) => {
  try {
    if (!req.files?.length)
      return res.status(400).json({ success: false, message: 'Select at least one document to upload' });

    const request = await ServiceRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });
    if (request.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const docs = await Promise.all(
      req.files.map((file, i) =>
        Document.create({
          requestId: request._id,
          uploadedBy: req.user._id,
          docType: Array.isArray(req.body.docTypes) ? req.body.docTypes[i] : req.body.docTypes || file.originalname,
          fileUrl: getFileUrl(req, file),
          fileName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          cloudinaryPublicId: file.filename,
        })
      )
    );

    if (['payment_done', 'documents_pending', 'documents_uploaded'].includes(request.status))
      await ServiceRequest.findByIdAndUpdate(request._id, { status: 'documents_uploaded' });

    const provider = await Provider.findById(request.providerId).populate('userId', '_id');
    if (provider?.userId)
      await createNotification({ userId: provider.userId._id, type: 'request_update', title: 'Documents Uploaded', message: `Client uploaded ${docs.length} document(s) for request ${request.requestNumber}`, link: `/provider/requests/${request._id}`, relatedId: request._id });

    res.status(201).json({ success: true, data: docs });
  } catch (err) { next(err); }
};

exports.getRequestDocuments = async (req, res, next) => {
  try {
    const request = await ServiceRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const provider = await Provider.findById(request.providerId);
    const isOwner = request.userId.toString() === req.user._id.toString();
    const isProvider = provider?.userId.toString() === req.user._id.toString();
    if (!isOwner && !isProvider && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const documents = await Document.find({ requestId: request._id }).populate('uploadedBy', 'name role');
    res.json({ success: true, data: documents });
  } catch (err) { next(err); }
};

exports.verifyDocument = async (req, res, next) => {
  try {
    const { verificationStatus, remarks } = req.body;
    const validStatuses = ['verified', 'rejected', 're_upload_requested'];
    if (!validStatuses.includes(verificationStatus))
      return res.status(400).json({ success: false, message: 'Invalid document verification status' });

    const existingDoc = await Document.findById(req.params.docId);
    if (!existingDoc) return res.status(404).json({ success: false, message: 'Document not found' });
    const requestForAuth = await ServiceRequest.findById(existingDoc.requestId);
    const providerForAuth = await Provider.findById(requestForAuth?.providerId);
    if (!requestForAuth || (providerForAuth?.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin'))
      return res.status(403).json({ success: false, message: 'Not authorized' });
    const doc = await Document.findByIdAndUpdate(
      req.params.docId,
      { verificationStatus, remarks, verifiedBy: req.user._id, verifiedAt: new Date() },
      { new: true }
    );
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found' });

    const request = await ServiceRequest.findById(doc.requestId).populate('userId', 'email');
    await createNotification({
      userId: request.userId._id,
      type: verificationStatus === 'verified' ? 'document_verified' : 'document_rejected',
      title: verificationStatus === 'verified' ? 'Document Verified' : 'Document Action Required',
      message: `Your document "${doc.docType}" has been ${verificationStatus}. ${remarks || ''}`,
      link: `/requests/${request._id}`,
      relatedId: request._id,
    });

    if (verificationStatus === 'verified')
      await sendEmail({ to: request.userId.email, subject: 'Document Verified - VyaparSetu', html: emailTemplates.documentVerified(doc.docType) }).catch(() => {});

    const requestDocuments = await Document.find({ requestId: request._id, isDeliverable: false });
    if (verificationStatus === 're_upload_requested' || verificationStatus === 'rejected') {
      await ServiceRequest.findByIdAndUpdate(request._id, { status: 'documents_pending' });
    } else if (requestDocuments.length && requestDocuments.every(item => item.verificationStatus === 'verified')) {
      await ServiceRequest.findByIdAndUpdate(request._id, { status: 'under_review' });
    }

    res.json({ success: true, data: doc });
  } catch (err) { next(err); }
};

exports.uploadDeliverable = async (req, res, next) => {
  try {
    if (!req.file)
      return res.status(400).json({ success: false, message: 'Select a deliverable to upload' });

    const request = await ServiceRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found' });

    const provider = await Provider.findById(request.providerId);
    if (provider?.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const doc = await Document.create({
      requestId: request._id,
      uploadedBy: req.user._id,
      docType: req.body.docType || 'deliverable',
      fileUrl: getFileUrl(req, req.file),
      fileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      cloudinaryPublicId: req.file.filename,
      verificationStatus: 'verified',
      isDeliverable: true,
    });

    const tasks = await Task.find({ requestId: request._id });
    const clientDocuments = await Document.find({ requestId: request._id, isDeliverable: false });
    const documentsVerified = clientDocuments.length && clientDocuments.every(item => item.verificationStatus === 'verified');
    if (tasks.length && tasks.every(task => task.status === 'completed') && documentsVerified) {
      request.status = 'completed';
      request.completedAt = new Date();
      await request.save();
    }

    await createNotification({ userId: request.userId, type: 'task_update', title: 'Deliverable Ready', message: `Your final document for request ${request.requestNumber} is ready to download.`, link: `/requests/${request._id}`, relatedId: request._id });

    res.status(201).json({ success: true, data: doc });
  } catch (err) { next(err); }
};
