const square = require('square/legacy');
const { randomUUID } = require('crypto');

// Initialize Square client
const client = new square.Client({
  accessToken: process.env.SQUARE_ACCESS_TOKEN,
  environment: process.env.SQUARE_ENVIRONMENT === 'production' ? square.Environment.Production : square.Environment.Sandbox
});

const paymentsApi = new square.PaymentsApi(client);

// Fix BigInt serialization issue for JSON responses
BigInt.prototype.toJSON = function() { return this.toString(); }

const processPayment = async (req, res) => {
  try {
    const { sourceId, amount, billingInfo } = req.body;

    if (!sourceId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required payment information'
      });
    }

    // Convert amount to cents (Square expects amount in smallest currency unit)
    const amountInCents = Math.round(amount * 100);

    console.log('Processing Square payment:', {
      sourceId,
      amount: amountInCents,
      billingInfo: billingInfo ? 'provided' : 'not provided'
    });

    const { result } = await paymentsApi.createPayment({
      idempotencyKey: randomUUID(),
      sourceId: sourceId,
      amountMoney: {
        currency: 'USD',
        amount: amountInCents
      },
      buyerEmailAddress: billingInfo?.email,
      billingAddress: billingInfo ? {
        addressLine1: billingInfo.address,
        locality: billingInfo.city,
        administrativeDistrictLevel1: billingInfo.state,
        postalCode: billingInfo.zipCode,
        country: 'US'
      } : undefined
    });

    console.log('Square payment successful:', result.payment.id);

    res.status(200).json({
      success: true,
      paymentId: result.payment.id,
      status: result.payment.status,
      data: result
    });

  } catch (error) {
    console.error('Square payment error:', error);
    
    // Handle specific Square API errors
    if (error.errors && error.errors.length > 0) {
      const errorMessages = error.errors.map(err => err.detail || err.message).join(', ');
      return res.status(400).json({
        success: false,
        message: `Payment failed: ${errorMessages}`,
        error: error.errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Payment processing failed',
      error: error.message
    });
  }
};

const getPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;

    if (!paymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment ID is required'
      });
    }

    const { result } = await paymentsApi.getPayment(paymentId);

    res.status(200).json({
      success: true,
      payment: result.payment
    });

  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get payment status',
      error: error.message
    });
  }
};

module.exports = {
  processPayment,
  getPaymentStatus
};
