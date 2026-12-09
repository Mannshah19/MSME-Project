const router = require('express').Router();
const { getMyNotifications, markAllAsRead, markOneAsRead } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getMyNotifications);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markOneAsRead);

module.exports = router;
