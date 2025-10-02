const squarePaymentService = require('../../services/payment/squareService');
const Order = require('../../models/Order');
const { PAYMENT_STATUS } = require('../../types/order');

/**
 * Process payment with Square
 * @route POST /api/payments/square/process
 * @access Public
 */
const processPayment = async (req, res) => {
  try {
    const {
      sourceId,
      amount,
      currency = 'USD',
      orderId,
      customerInfo,
      items
    } = req.body;

    // Validate required fields
    if (!sourceId || !amount || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information'
      });
    }

    // Create order in Square first
    const orderResult = await squarePaymentService.createOrder({
      items: items || [],
      locationId: process.env.SQUARE_LOCATION_ID
    });

    if (!orderResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Failed to create order',
        error: orderResult.error
      });
    }

    // Process payment
    const paymentResult = await squarePaymentService.createPayment({
      sourceId,
      amount,
      currency,
      orderId: orderResult.order.id,
      customerInfo
    });

    if (!paymentResult.success) {
      return res.status(400).json({
        success: false,
        message: 'Payment processing failed',
        error: paymentResult.error
      });
    }

    // Update order in database
    const order = await Order.findById(orderId);
    if (order) {
      order.paymentStatus = PAYMENT_STATUS.COMPLETED;
      order.paymentMethod = 'square';
      order.paymentId = paymentResult.payment.id;
      order.squareOrderId = orderResult.order.id;
      await order.save();
    }

    res.json({
      success: true,
      message: 'Payment processed successfully',
      payment: {
        id: paymentResult.payment.id,
        status: paymentResult.payment.status,
        amount: paymentResult.payment.amountMoney.amount / 100,
        currency: paymentResult.payment.amountMoney.currency
      },
      order: {
        id: orderResult.order.id,
        status: orderResult.order.state
      }
    });
  } catch (error) {
    console.error('Square payment processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Get payment status
 * @route GET /api/payments/square/status/:paymentId
 * @access Public
 */
const getPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;

    const result = await squarePaymentService.getPayment(paymentId);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
        error: result.error
      });
    }

    res.json({
      success: true,
      payment: {
        id: result.payment.id,
        status: result.payment.status,
        amount: result.payment.amountMoney.amount / 100,
        currency: result.payment.amountMoney.currency,
        createdAt: result.payment.createdAt
      }
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Refund payment
 * @route POST /api/payments/square/refund
 * @access Private (Admin)
 */
const refundPayment = async (req, res) => {
  try {
    const { paymentId, amount, reason } = req.body;

    if (!paymentId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID and amount are required'
      });
    }

    const result = await squarePaymentService.refundPayment(paymentId, amount, reason);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: 'Refund failed',
        error: result.error
      });
    }

    // Update order status in database
    const order = await Order.findOne({ paymentId });
    if (order) {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;
      await order.save();
    }

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refund: {
        id: result.refund.id,
        amount: result.refund.amountMoney.amount / 100,
        currency: result.refund.amountMoney.currency,
        status: result.refund.status
      }
    });
  } catch (error) {
    console.error('Refund payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

/**
 * Handle Square webhooks
 * @route POST /api/payments/square/webhook
 * @access Public
 */
const handleWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-square-signature'];
    const body = JSON.stringify(req.body);
    const url = req.originalUrl;

    // Verify webhook signature
    const isValid = squarePaymentService.verifyWebhookSignature(signature, body, url);
    
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid webhook signature'
      });
    }

    const event = req.body;
    console.log('Square webhook received:', event);

    // Handle different webhook events
    switch (event.type) {
      case 'payment.updated':
        await handlePaymentUpdated(event.data.object);
        break;
      case 'refund.updated':
        await handleRefundUpdated(event.data.object);
        break;
      default:
        console.log('Unhandled webhook event type:', event.type);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook handling error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
      error: error.message
    });
  }
};

/**
 * Handle payment updated webhook
 */
const handlePaymentUpdated = async (payment) => {
  try {
    const order = await Order.findOne({ paymentId: payment.id });
    if (order) {
      // Update order status based on payment status
      switch (payment.status) {
        case 'COMPLETED':
          order.paymentStatus = PAYMENT_STATUS.COMPLETED;
          break;
        case 'FAILED':
          order.paymentStatus = PAYMENT_STATUS.FAILED;
          break;
        case 'CANCELED':
          order.paymentStatus = PAYMENT_STATUS.CANCELLED;
          break;
      }
      await order.save();
    }
  } catch (error) {
    console.error('Error handling payment updated webhook:', error);
  }
};

/**
 * Handle refund updated webhook
 */
const handleRefundUpdated = async (refund) => {
  try {
    const order = await Order.findOne({ paymentId: refund.paymentId });
    if (order) {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;
      await order.save();
    }
  } catch (error) {
    console.error('Error handling refund updated webhook:', error);
  }
};

module.exports = {
  processPayment,
  getPaymentStatus,
  refundPayment,
  handleWebhook
};
