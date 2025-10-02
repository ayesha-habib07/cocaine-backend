const emailService = require('./emailService');
const { verifyEmailConfig } = require('./emailConfig');

// Test email functionality
async function testEmailService() {
  console.log('🧪 Testing Email Service...\n');

  // First, verify email configuration
  console.log('1. Verifying email configuration...');
  const isConfigValid = await verifyEmailConfig();
  
  if (!isConfigValid) {
    console.error('❌ Email configuration is invalid. Please check your Gmail credentials.');
    return;
  }

  console.log('✅ Email configuration is valid!\n');

  // Test 1: Send a simple test email
  console.log('2. Sending test email...');
  const testResult = await emailService.sendEmail(
    'test@example.com', // Replace with your email for testing
    'Test Email from Cocaine Store',
    '<h1>Test Email</h1><p>This is a test email from the Cocaine Store backend.</p>',
    'Test Email - This is a test email from the Cocaine Store backend.'
  );

  if (testResult.success) {
    console.log('✅ Test email sent successfully!');
  } else {
    console.log('❌ Test email failed:', testResult.error);
  }

  // Test 2: Send welcome email
  console.log('\n3. Testing welcome email template...');
  const welcomeResult = await emailService.sendWelcomeEmail(
    'test@example.com', // Replace with your email for testing
    'Test User'
  );

  if (welcomeResult.success) {
    console.log('✅ Welcome email sent successfully!');
  } else {
    console.log('❌ Welcome email failed:', welcomeResult.error);
  }

  // Test 3: Send order confirmation email
  console.log('\n4. Testing order confirmation email template...');
  const mockOrder = {
    orderNumber: 'ORD-12345',
    items: [
      { product: { name: 'Test Product 1' }, quantity: 2, price: 29.99 },
      { product: { name: 'Test Product 2' }, quantity: 1, price: 49.99 }
    ],
    totalAmount: 109.97,
    shippingAddress: {
      street: '123 Test Street',
      city: 'Test City',
      state: 'TS',
      zipCode: '12345',
      country: 'Test Country'
    }
  };

  const mockUser = {
    name: 'Test User',
    email: 'test@example.com'
  };

  const orderResult = await emailService.sendOrderConfirmationEmail(
    'test@example.com', // Replace with your email for testing
    mockOrder,
    mockUser
  );

  if (orderResult.success) {
    console.log('✅ Order confirmation email sent successfully!');
  } else {
    console.log('❌ Order confirmation email failed:', orderResult.error);
  }

  // Test 4: Send password reset email
  console.log('\n5. Testing password reset email template...');
  const resetResult = await emailService.sendPasswordResetEmail(
    'test@example.com', // Replace with your email for testing
    'Test User',
    'mock-reset-token-12345'
  );

  if (resetResult.success) {
    console.log('✅ Password reset email sent successfully!');
  } else {
    console.log('❌ Password reset email failed:', resetResult.error);
  }

  console.log('\n🎉 Email service testing completed!');
}

// Run the test if this file is executed directly
if (require.main === module) {
  testEmailService().catch(console.error);
}

module.exports = { testEmailService };
