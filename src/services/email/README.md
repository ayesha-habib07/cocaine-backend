# Email Service Setup

This email service uses Nodemailer with Gmail SMTP to send various types of emails for the Cocaine Store application.

## Gmail Setup

### 1. Enable 2-Factor Authentication
- Go to your Google Account settings
- Navigate to Security → 2-Step Verification
- Enable 2-Factor Authentication if not already enabled

### 2. Generate App Password
- In Google Account settings, go to Security → 2-Step Verification
- Scroll down to "App passwords"
- Select "Mail" and "Other (Custom name)"
- Enter "Cocaine Store Backend" as the name
- Copy the generated 16-character password

### 3. Environment Variables
Add these variables to your `.env` file:

```env
# Email Configuration (Gmail)
GMAIL_USER=your_email@gmail.com
GMAIL_APP_PASSWORD=your_16_character_app_password
EMAIL_FROM_NAME=Cocaine Store
FRONTEND_URL=http://localhost:3000
```

## Usage

### Basic Email Sending
```javascript
const { emailService } = require('./services/email');

// Send a simple email
await emailService.sendEmail(
  'user@example.com',
  'Subject',
  '<h1>HTML Content</h1>',
  'Plain text content'
);
```

### Pre-built Email Templates

#### Welcome Email
```javascript
await emailService.sendWelcomeEmail('user@example.com', 'John Doe');
```

#### Order Confirmation
```javascript
const order = {
  orderNumber: 'ORD-12345',
  items: [...],
  totalAmount: 99.99,
  shippingAddress: {...}
};
const user = { name: 'John Doe', email: 'user@example.com' };

await emailService.sendOrderConfirmationEmail('user@example.com', order, user);
```

#### Password Reset
```javascript
await emailService.sendPasswordResetEmail('user@example.com', 'John Doe', 'reset-token');
```

#### Order Shipped Notification
```javascript
const order = {
  orderNumber: 'ORD-12345',
  trackingNumber: 'TRK-67890'
};
const user = { name: 'John Doe' };

await emailService.sendOrderShippedEmail('user@example.com', order, user);
```

#### Custom Notification
```javascript
await emailService.sendNotificationEmail(
  'user@example.com',
  'Special Offer',
  'Check out our latest deals!',
  'View Offers',
  'https://example.com/offers'
);
```

#### Bulk Emails
```javascript
const recipients = ['user1@example.com', 'user2@example.com', 'user3@example.com'];
await emailService.sendBulkEmail(recipients, 'Newsletter', '<h1>Newsletter Content</h1>');
```

## Testing

Run the email test to verify your configuration:

```bash
node src/services/email/testEmail.js
```

## Email Templates

All email templates are located in `emailTemplates.js` and include:
- Responsive HTML design
- Professional styling
- Brand consistency
- Mobile-friendly layout

## Error Handling

The email service includes comprehensive error handling:
- SMTP connection verification
- Individual email send failures
- Bulk email batch processing
- Rate limiting protection

## Security Notes

- Never commit your `.env` file to version control
- Use App Passwords instead of your regular Gmail password
- The App Password is specific to this application
- Consider using environment-specific email addresses for testing
