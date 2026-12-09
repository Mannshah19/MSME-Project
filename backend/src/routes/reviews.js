const router = require('express').Router();
const { submitReview, getProviderReviews, replyToReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('user'), submitReview);
router.get('/provider/:providerId', getProviderReviews);
router.patch('/:id/reply', protect, authorize('provider'), replyToReview);

module.exports = router;
