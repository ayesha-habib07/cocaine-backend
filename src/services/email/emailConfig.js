const nodemailer = require('nodemailer');
require('dotenv').config();

// Create reusable transporter object with support for custom SMTP or Gmail
const createTransporter = () => {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASSWORD,
    GMAIL_USER,
    GMAIL_APP_PASSWORD
  } = process.env;

  // Prefer Gmail App Password when configured
  if (GMAIL_USER && GMAIL_APP_PASSWORD) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: GMAIL_USER,
        pass: GMAIL_APP_PASSWORD
      }
    });
  }

  // Fallback to custom SMTP if host is provided
  if (SMTP_HOST) {
    const port = SMTP_PORT ? parseInt(SMTP_PORT, 10) : 587;
    const secure = typeof SMTP_SECURE === 'string'
      ? SMTP_SECURE.toLowerCase() === 'true'
      : port === 465; // default secure for 465

    return nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure,
      auth: SMTP_USER && SMTP_PASSWORD ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined
    });
  }

  throw new Error('Email transport not configured. Provide SMTP_HOST (and credentials) or GMAIL_USER/GMAIL_APP_PASSWORD.');
};

// Verify transporter configuration
const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email server is ready to send messages');
    return true;
  } catch (error) {
    console.error('❌ Email server configuration error:', error.message);
    return false;
  }
};

module.exports = {
  createTransporter,
  verifyEmailConfig
};
