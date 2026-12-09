const router = require('express').Router();
const { raiseComplaint, getMyComplaints, getAllComplaints, resolveComplaint } = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, raiseComplaint);
router.get('/my', protect, getMyComplaints);
router.get('/', protect, authorize('admin'), getAllComplaints);
router.patch('/:id/resolve', protect, authorize('admin'), resolveComplaint);

module.exports = router;
