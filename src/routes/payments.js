const express = require('express');
const router = express.Router();
const { processPayment, getPaymentStatus } = require('../controllers/payments/squareController');

// Square payment routes
router.post('/square/process', processPayment);
router.get('/square/status/:paymentId', getPaymentStatus);

module.exports = router;