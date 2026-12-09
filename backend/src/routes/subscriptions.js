const router = require('express').Router();
const { createSubscription, getMySubscriptions, updateSubscriptionStatus } = require('../controllers/subscriptionController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('user'), createSubscription);
router.get('/my', protect, getMySubscriptions);
router.patch('/:id/status', protect, authorize('user'), updateSubscriptionStatus);

module.exports = router;
