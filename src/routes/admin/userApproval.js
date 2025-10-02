const express = require('express');
const router = express.Router();

// Import controllers
const {
  getPendingRegistrations,
  getUserDetails,
  approveUser,
  rejectUser,
  getApprovalStats
} = require('../../controllers/admin/userApproval');

// Import middleware
const { authenticate, authorize } = require('../../middleware/auth');

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// Get pending registrations with pagination and filtering
router.get('/pending', getPendingRegistrations);

// Get approval statistics
router.get('/stats', getApprovalStats);

// Get specific user details
router.get('/user/:userId', getUserDetails);

// Approve user registration
router.post('/approve/:userId', approveUser);

// Reject user registration
router.post('/reject/:userId', rejectUser);

module.exports = router;
