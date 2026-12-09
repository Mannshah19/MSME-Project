const router = require('express').Router();
const {
  getDashboard, getProviders, verifyProvider, getAllRequests,
  getAllPayments, getAllServices, approveService, getAllUsers, toggleUserStatus
} = require('../controllers/adminController');
const { updatePayoutStatus } = require('../controllers/adminController');
const { getAllComplaints, resolveComplaint } = require('../controllers/complaintController');
const { createCategory, updateCategory } = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');

const admin = [protect, authorize('admin')];

router.get('/dashboard', ...admin, getDashboard);
router.get('/providers', ...admin, getProviders);
router.patch('/providers/:id/verify', ...admin, verifyProvider);
router.get('/requests', ...admin, getAllRequests);
router.get('/payments', ...admin, getAllPayments);
router.patch('/payments/:id/payout', ...admin, updatePayoutStatus);
router.get('/services', ...admin, getAllServices);
router.patch('/services/:id/approve', ...admin, approveService);
router.get('/users', ...admin, getAllUsers);
router.patch('/users/:id/toggle', ...admin, toggleUserStatus);
router.get('/complaints', ...admin, getAllComplaints);
router.patch('/complaints/:id/resolve', ...admin, resolveComplaint);
router.post('/categories', ...admin, createCategory);
router.put('/categories/:id', ...admin, updateCategory);

module.exports = router;
