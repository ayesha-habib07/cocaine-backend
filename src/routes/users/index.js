const express = require('express');
const router = express.Router();

// Import user controllers
const {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getUserOrders
} = require('../../controllers/users');

// Import auth middleware
const { authenticate } = require('../../middleware/auth');

// All routes are protected
router.use(authenticate);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.delete('/account', deleteAccount);
router.get('/orders', getUserOrders);

module.exports = router;
