const express = require('express');
const router = express.Router();
const squareController = require('../controllers/payments/squareController');
const squareTestController = require('../controllers/payments/squareTestController');
const { authenticate, authorize } = require('../middleware/auth');

// Square payment routes
router.post('/square/process', squareController.processPayment);
router.get('/square/status/:paymentId', squareController.getPaymentStatus);
router.post('/square/refund', authenticate, authorize('admin'), squareController.refundPayment);
router.post('/square/webhook', squareController.handleWebhook);

// Square test routes (for debugging)
router.get('/square/test-connectivity', authenticate, authorize('admin'), squareTestController.testSquareConnectivity);

module.exports = router;
