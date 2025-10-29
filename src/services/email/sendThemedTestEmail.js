const { emailService } = require('./');

function buildThemedEmailHtml({ title, bodyHtml }) {
  const siteUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const brandName = process.env.EMAIL_FROM_NAME || 'Hype Beverages®';

  return `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 640px; margin: 0 auto; background-color: #ffffff; border: 1px solid #eaeaea; border-radius: 10px; overflow: hidden;">
      <!-- Header -->
      <div style="background-color: #111111; color: #ffffff; padding: 24px 28px; text-align: center;">
        <a href="${siteUrl}" style="color: #ffffff; text-decoration: none; display: inline-block;">
          <div style="font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">${brandName}</div>
        </a>
      </div>

      <!-- Body -->
      <div style="padding: 28px; color: #222222;">
        <h1 style="margin: 0 0 8px 0; font-size: 22px; line-height: 1.3;">${title}</h1>
        <div style="height: 2px; width: 56px; background: #111111; margin: 14px 0 22px 0; border-radius: 2px;"></div>
        <div style="font-size: 14px; line-height: 1.7; color: #333333;">
          ${bodyHtml}
        </div>
        <div style="text-align: center; margin: 28px 0 4px 0;">
          <a href="${siteUrl}" style="background-color: #111111; color: #ffffff; padding: 12px 22px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">Visit Website</a>
        </div>
      </div>

      <!-- Footer -->
      <div style="background: #fafafa; color: #666666; padding: 18px 24px; text-align: center; font-size: 12px; border-top: 1px solid #eeeeee;">
        <div style="margin-bottom: 6px;">© ${new Date().getFullYear()} ${brandName}. All rights reserved.</div>
        <div style="margin-top: 6px;">
          <a href="${siteUrl}" style="color: #666666; text-decoration: underline;">Home</a>
          <span style="margin: 0 8px; color: #cccccc;">|</span>
          <a href="${siteUrl}/contact" style="color: #666666; text-decoration: underline;">Contact</a>
        </div>
      </div>
    </div>
  `;
}

async function main() {
  const recipient = process.argv[2] || process.env.TEST_EMAIL_TO;
  if (!recipient) {
    console.error('Please provide a recipient email as an argument or set TEST_EMAIL_TO in env.');
    process.exit(1);
  }

  const title = 'A Note from Hype Beverages®';
  const bodyHtml = `
    <p>Hey there,</p>
    <p>Thanks for checking out our store. This is a themed test email to confirm your email configuration is working as expected.</p>
    <p>We craft energizing beverages designed to keep you moving—stay tuned for more updates and exclusive offers.</p>
    <p style="margin: 0;">— The ${process.env.EMAIL_FROM_NAME || 'Hype Beverages®'} Team</p>
  `;

  const html = buildThemedEmailHtml({ title, bodyHtml });

  const subject = `${process.env.EMAIL_FROM_NAME || 'Hype Beverages®'} — Test Email`;
  const result = await emailService.sendEmail(recipient, subject, html);
  if (result.success) {
    console.log('Sent themed test email to', recipient, 'messageId:', result.messageId);
  } else {
    console.error('Failed to send themed test email:', result.error);
    process.exit(1);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { buildThemedEmailHtml };


