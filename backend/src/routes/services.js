const router = require('express').Router();
const { getServices, getRecommendedServices, getServiceById, createService, updateService, deleteService, getMyServices } = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getServices);
router.get('/recommended', protect, authorize('user'), getRecommendedServices);
router.get('/my', protect, authorize('provider'), getMyServices);
router.get('/:id', getServiceById);
router.post('/', protect, authorize('provider'), createService);
router.put('/:id', protect, authorize('provider'), updateService);
router.delete('/:id', protect, authorize('provider'), deleteService);

module.exports = router;
