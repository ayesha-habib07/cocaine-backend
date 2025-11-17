// Email templates for different use cases

const getWelcomeEmailTemplate = (userName) => {
  return {
    subject: 'Welcome to Cocaine Store!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">Welcome to Cocaine Store!</h1>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <h2 style="color: #333;">Hello ${userName}!</h2>
          <p>Thank you for registering with us. We're excited to have you as part of our community!</p>
          <p>You can now:</p>
          <ul>
            <li>Browse our amazing collection of products</li>
            <li>Add items to your wishlist</li>
            <li>Place orders and track them</li>
            <li>Manage your profile</li>
          </ul>
          <p>If you have any questions, feel free to contact our support team.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" 
               style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Start Shopping
            </a>
          </div>
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `
  };
};

const getOrderConfirmationTemplate = (order, user) => {
  const { orderNumber, items, totalAmount, shippingAddress } = order;
  
  return {
    subject: `Order Confirmation - #${orderNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">Order Confirmation</h1>
          <p style="margin: 10px 0 0 0; color: #666;">Order #${orderNumber}</p>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <h2 style="color: #333;">Hello ${user.name}!</h2>
          <p>Thank you for your order! We've received your order and will process it shortly.</p>
          
          <h3 style="color: #333; margin-top: 30px;">Order Details:</h3>
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
            ${items.map(item => `
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span>${item.product.name} x${item.quantity}</span>
                <span>$${item.price}</span>
              </div>
            `).join('')}
            <hr style="margin: 15px 0;">
            <div style="display: flex; justify-content: space-between; font-weight: bold;">
              <span>Total:</span>
              <span>$${totalAmount}</span>
            </div>
          </div>
          
          <h3 style="color: #333; margin-top: 30px;">Shipping Address:</h3>
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px;">
            <p>${shippingAddress.street}<br>
            ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}<br>
            ${shippingAddress.country}</p>
          </div>
          
          <p style="margin-top: 30px;">We'll send you another email when your order ships!</p>
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `
  };
};

const getPasswordResetTemplate = (userName, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  
  return {
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">Password Reset</h1>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <h2 style="color: #333;">Hello ${userName}!</h2>
          <p>We received a request to reset your password. Click the button below to reset it:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #dc3545; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p><strong>Note:</strong> This link will expire in 1 hour for security reasons.</p>
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `
  };
};

const getOrderShippedTemplate = (order, user) => {
  const { orderNumber, trackingNumber } = order;
  
  return {
    subject: `Your Order #${orderNumber} Has Shipped!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">Your Order Has Shipped!</h1>
          <p style="margin: 10px 0 0 0; color: #666;">Order #${orderNumber}</p>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <h2 style="color: #333;">Hello ${user.name}!</h2>
          <p>Great news! Your order has been shipped and is on its way to you.</p>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
            <p>You can track your package using the tracking number above.</p>
          </div>
          
          <p>Expected delivery: 3-5 business days</p>
          <p>Thank you for shopping with us!</p>
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `
  };
};

const getOrderStatusUpdateTemplate = (order, user, newStatus, note) => {
  const { orderNumber, trackingNumber } = order;
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const trackingUrl = `${frontendUrl}/track-order?orderId=${orderNumber}`;
  
  const statusLabels = {
    processing: 'Processing',
    completed: 'Completed',
    shipped: 'Shipped',
    cancelled: 'Cancelled'
  };
  
  const statusMessages = {
    processing: 'Your order is being processed and prepared for shipment.',
    completed: 'Your order has been completed successfully!',
    shipped: 'Your order has been shipped and is on its way to you.',
    cancelled: 'Your order has been cancelled. If you have any questions, please contact our support team.'
  };
  
  const statusLabel = statusLabels[newStatus] || newStatus;
  const statusMessage = statusMessages[newStatus] || `Your order status has been updated to ${statusLabel}.`;
  
  return {
    subject: `Order #${orderNumber} Status Update: ${statusLabel}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">Order Status Update</h1>
          <p style="margin: 10px 0 0 0; color: #666;">Order #${orderNumber}</p>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <h2 style="color: #333;">Hello ${user.name}!</h2>
          <p>${statusMessage}</p>
          
          <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>New Status:</strong> ${statusLabel}</p>
            ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
            ${trackingNumber ? `<p><strong>Tracking Number:</strong> ${trackingNumber}</p>` : ''}
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${trackingUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Track Your Order
            </a>
          </div>
          
          <p>Thank you for shopping with us!</p>
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `
  };
};

module.exports = {
  getWelcomeEmailTemplate,
  getOrderConfirmationTemplate,
  getPasswordResetTemplate,
  getOrderShippedTemplate,
  getOrderStatusUpdateTemplate
};
