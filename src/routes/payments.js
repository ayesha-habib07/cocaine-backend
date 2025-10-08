const express = require('express');
const router = express.Router();
const squareController = require('../controllers/payments/squareController');
const { authenticate, authorize } = require('../middleware/auth');

// Square payment routes
router.post('/square/process', squareController.processPayment);
router.get('/square/status/:paymentId', squareController.getPaymentStatus);
router.post('/square/refund', authenticate, authorize('admin'), squareController.refundPayment);
router.post('/square/webhook', squareController.handleWebhook);

module.exports = router;
