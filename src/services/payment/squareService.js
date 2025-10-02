const { paymentsApi, ordersApi, customersApi, squareConfig } = require('../../config/square');
const { v4: uuidv4 } = require('uuid');

class SquarePaymentService {
  /**
   * Create a payment using Square
   * @param {Object} paymentData - Payment information
   * @param {string} paymentData.sourceId - Square payment source ID (from frontend)
   * @param {number} paymentData.amount - Amount in cents
   * @param {string} paymentData.currency - Currency code (default: USD)
   * @param {string} paymentData.orderId - Order ID for reference
   * @param {Object} paymentData.customerInfo - Customer information
   * @returns {Promise<Object>} Payment result
   */
  async createPayment(paymentData) {
    try {
      const {
        sourceId,
        amount,
        currency = 'USD',
        orderId,
        customerInfo
      } = paymentData;

      // Create customer if customerInfo is provided
      let customerId = null;
      if (customerInfo && customerInfo.email) {
        try {
          const customerResponse = await customersApi.createCustomer({
            givenName: customerInfo.firstName || '',
            familyName: customerInfo.lastName || '',
            emailAddress: customerInfo.email,
            phoneNumber: customerInfo.phone || ''
          });
          customerId = customerResponse.result.customer?.id;
        } catch (error) {
          console.log('Customer creation failed, proceeding without customer:', error.message);
        }
      }

      // Create payment request
      const paymentRequest = {
        sourceId,
        amountMoney: {
          amount: Math.round(amount * 100), // Convert to cents
          currency: currency
        },
        idempotencyKey: uuidv4(),
        locationId: squareConfig.locationId,
        orderId: orderId,
        customerId: customerId,
        note: `Order ${orderId} payment`
      };

      const response = await paymentsApi.createPayment(paymentRequest);
      
      if (response.result.payment) {
        return {
          success: true,
          payment: response.result.payment,
          customerId: customerId
        };
      } else {
        throw new Error('Payment creation failed');
      }
    } catch (error) {
      console.error('Square payment error:', error);
      return {
        success: false,
        error: error.message || 'Payment processing failed'
      };
    }
  }

  /**
   * Create an order in Square
   * @param {Object} orderData - Order information
   * @param {Array} orderData.items - Order items
   * @param {string} orderData.locationId - Square location ID
   * @returns {Promise<Object>} Order result
   */
  async createOrder(orderData) {
    try {
      const { items, locationId = squareConfig.locationId } = orderData;

      // Convert items to Square line items
      const lineItems = items.map(item => ({
        name: item.productName,
        quantity: item.quantity.toString(),
        basePriceMoney: {
          amount: Math.round(item.unitPrice * 100), // Convert to cents
          currency: 'USD'
        },
        note: `SKU: ${item.productSku}`
      }));

      const orderRequest = {
        order: {
          locationId: locationId,
          lineItems: lineItems,
          state: 'OPEN'
        },
        idempotencyKey: uuidv4()
      };

      const response = await ordersApi.createOrder(orderRequest);
      
      if (response.result.order) {
        return {
          success: true,
          order: response.result.order
        };
      } else {
        throw new Error('Order creation failed');
      }
    } catch (error) {
      console.error('Square order creation error:', error);
      return {
        success: false,
        error: error.message || 'Order creation failed'
      };
    }
  }

  /**
   * Get payment details
   * @param {string} paymentId - Square payment ID
   * @returns {Promise<Object>} Payment details
   */
  async getPayment(paymentId) {
    try {
      const response = await paymentsApi.getPayment(paymentId);
      return {
        success: true,
        payment: response.result.payment
      };
    } catch (error) {
      console.error('Square get payment error:', error);
      return {
        success: false,
        error: error.message || 'Failed to retrieve payment'
      };
    }
  }

  /**
   * Refund a payment
   * @param {string} paymentId - Square payment ID
   * @param {number} amount - Refund amount in cents
   * @param {string} reason - Refund reason
   * @returns {Promise<Object>} Refund result
   */
  async refundPayment(paymentId, amount, reason = 'Customer requested refund') {
    try {
      const refundRequest = {
        paymentId: paymentId,
        amountMoney: {
          amount: Math.round(amount * 100), // Convert to cents
          currency: 'USD'
        },
        idempotencyKey: uuidv4(),
        reason: reason
      };

      const response = await paymentsApi.refundPayment(refundRequest);
      
      if (response.result.refund) {
        return {
          success: true,
          refund: response.result.refund
        };
      } else {
        throw new Error('Refund failed');
      }
    } catch (error) {
      console.error('Square refund error:', error);
      return {
        success: false,
        error: error.message || 'Refund failed'
      };
    }
  }

  /**
   * Verify webhook signature
   * @param {string} signature - Webhook signature
   * @param {string} body - Request body
   * @param {string} url - Webhook URL
   * @returns {boolean} Whether signature is valid
   */
  verifyWebhookSignature(signature, body, url) {
    try {
      // Square webhook signature verification would go here
      // This is a simplified version - in production, use Square's webhook verification
      return true;
    } catch (error) {
      console.error('Webhook signature verification error:', error);
      return false;
    }
  }
}

module.exports = new SquarePaymentService();
