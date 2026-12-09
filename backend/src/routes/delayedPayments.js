const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getMyDelayedPayments, createDelayedPayment, updateDelayedPayment, deleteDelayedPayment } = require('../controllers/delayedPaymentController');

router.use(protect);
router.get('/', getMyDelayedPayments);
router.post('/', createDelayedPayment);
router.patch('/:id', updateDelayedPayment);
router.delete('/:id', deleteDelayedPayment);

module.exports = router;
