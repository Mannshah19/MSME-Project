const router = require('express').Router();
const { createRequest, getMyRequests, getRequestById, updateRequestStatus } = require('../controllers/requestController');
const { uploadDocuments, getRequestDocuments, uploadDeliverable } = require('../controllers/documentController');
const { getMessages, createMessage } = require('../controllers/messageController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/', protect, authorize('user'), createRequest);
router.get('/my-requests', protect, getMyRequests);
router.get('/:id', protect, getRequestById);
router.get('/:requestId/messages', protect, getMessages);
router.post('/:requestId/messages', protect, createMessage);
router.patch('/:id/status', protect, updateRequestStatus);
router.post('/:requestId/documents', protect, authorize('user'), upload.array('files', 10), uploadDocuments);
router.get('/:requestId/documents', protect, getRequestDocuments);
router.post('/:requestId/deliverable', protect, authorize('provider'), upload.single('file'), uploadDeliverable);

module.exports = router;
