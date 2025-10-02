const express = require('express');
const router = express.Router();

// Import order controllers
const {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderByNumber
} = require('../../controllers/orders');

// Import auth middleware
const { authenticate, authorize, optionalAuth } = require('../../middleware/auth');

// Public routes (for guest orders)
router.post('/guest', createOrder);
router.get('/guest/:orderNumber', getOrderByNumber);

// Protected routes
router.post('/', authenticate, createOrder);
router.get('/', authenticate, getOrders);
router.get('/:id', authenticate, getOrder);
router.put('/:id/status', authenticate, authorize('admin'), updateOrderStatus);
router.put('/:id/cancel', authenticate, cancelOrder);

module.exports = router;
