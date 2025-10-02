const express = require('express');
const router = express.Router();
const squareController = require('../controllers/payments/squareController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Square payment routes
router.post('/square/process', squareController.processPayment);
router.get('/square/status/:paymentId', squareController.getPaymentStatus);
router.post('/square/refund', authenticateToken, authorizeRoles(['admin']), squareController.refundPayment);
router.post('/square/webhook', squareController.handleWebhook);

module.exports = router;
