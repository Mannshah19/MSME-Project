const router = require('express').Router();
const {
  registerProvider, getProviderProfile, getMyProviderProfile, updateProviderProfile,
  uploadCredentialDoc, getProviderDashboard, getProviderRequests, getProviderEarnings, searchProviders
} = require('../controllers/providerController');
const { verifyDocument } = require('../controllers/documentController');
const { updateTask, addTask } = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/search', searchProviders);
router.get('/dashboard', protect, authorize('provider'), getProviderDashboard);
router.get('/me', protect, authorize('provider'), getMyProviderProfile);
router.get('/requests', protect, authorize('provider'), getProviderRequests);
router.get('/earnings', protect, authorize('provider'), getProviderEarnings);
router.post('/register', protect, registerProvider);
router.put('/profile', protect, authorize('provider'), updateProviderProfile);
router.post('/credentials', protect, authorize('provider'), upload.single('file'), uploadCredentialDoc);
router.patch('/documents/:docId/verify', protect, authorize('provider'), verifyDocument);
router.patch('/tasks/:taskId', protect, authorize('provider'), updateTask);
router.post('/requests/:requestId/tasks', protect, authorize('provider'), addTask);
router.get('/:id', getProviderProfile);

module.exports = router;
