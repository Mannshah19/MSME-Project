const router = require('express').Router();
const { createOrder, verifyPayment, getMyPayments, handleWebhook } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/webhook', handleWebhook);
router.post('/create-order', protect, createOrder);
router.post('/verify', protect, verifyPayment);
router.get('/my', protect, getMyPayments);

module.exports = router;
