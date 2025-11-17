const { createTransporter } = require('./emailConfig');
const {
  getWelcomeEmailTemplate,
  getOrderConfirmationTemplate,
  getPasswordResetTemplate,
  getOrderShippedTemplate,
  getOrderStatusUpdateTemplate
} = require('./emailTemplates');

class EmailService {
  constructor() {
    this.transporter = createTransporter();
  }

  /**
   * Send a generic email
   * @param {string} to - Recipient email address
   * @param {string} subject - Email subject
   * @param {string} html - HTML content
   * @param {string} text - Plain text content (optional)
   */
  async sendEmail(to, subject, html, text = null) {
    try {
      const fromName = process.env.EMAIL_FROM_NAME || 'Cocaine Store';
      const fromAddress = process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER || process.env.GMAIL_USER;
      const mailOptions = {
        from: {
          name: fromName,
          address: fromAddress
        },
        to,
        subject,
        html,
        text: text || this.stripHtml(html)
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', result.messageId);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Error sending email:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send welcome email to new user
   * @param {string} userEmail - User's email address
   * @param {string} userName - User's name
   */
  async sendWelcomeEmail(userEmail, userName) {
    const template = getWelcomeEmailTemplate(userName);
    return await this.sendEmail(userEmail, template.subject, template.html);
  }

  /**
   * Send order confirmation email
   * @param {string} userEmail - User's email address
   * @param {Object} order - Order details
   * @param {Object} user - User details
   */
  async sendOrderConfirmationEmail(userEmail, order, user) {
    const template = getOrderConfirmationTemplate(order, user);
    return await this.sendEmail(userEmail, template.subject, template.html);
  }

  /**
   * Send password reset email
   * @param {string} userEmail - User's email address
   * @param {string} userName - User's name
   * @param {string} resetToken - Password reset token
   */
  async sendPasswordResetEmail(userEmail, userName, resetToken) {
    const template = getPasswordResetTemplate(userName, resetToken);
    return await this.sendEmail(userEmail, template.subject, template.html);
  }

  /**
   * Send order shipped notification
   * @param {string} userEmail - User's email address
   * @param {Object} order - Order details with tracking info
   * @param {Object} user - User details
   */
  async sendOrderShippedEmail(userEmail, order, user) {
    const template = getOrderShippedTemplate(order, user);
    return await this.sendEmail(userEmail, template.subject, template.html);
  }

  /**
   * Send order status update notification
   * @param {string} userEmail - User's email address
   * @param {Object} order - Order details
   * @param {Object} user - User details
   * @param {string} newStatus - New order status
   * @param {string} note - Optional note about the status change
   */
  async sendOrderStatusUpdateEmail(userEmail, order, user, newStatus, note = '') {
    const template = getOrderStatusUpdateTemplate(order, user, newStatus, note);
    return await this.sendEmail(userEmail, template.subject, template.html);
  }

  /**
   * Send custom notification email
   * @param {string} userEmail - User's email address
   * @param {string} title - Email title
   * @param {string} message - Email message
   * @param {string} actionText - Action button text (optional)
   * @param {string} actionUrl - Action button URL (optional)
   */
  async sendNotificationEmail(userEmail, title, message, actionText = null, actionUrl = null) {
    const subject = `Notification: ${title}`;
    
    let actionButton = '';
    if (actionText && actionUrl) {
      actionButton = `
        <div style="text-align: center; margin: 30px 0;">
          <a href="${actionUrl}" 
             style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            ${actionText}
          </a>
        </div>
      `;
    }

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 10px;">
          <h1 style="color: #333; margin: 0;">${title}</h1>
        </div>
        <div style="padding: 20px; background-color: #fff;">
          <p>${message}</p>
          ${actionButton}
        </div>
        <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
          <p>© 2024 Cocaine Store. All rights reserved.</p>
        </div>
      </div>
    `;

    return await this.sendEmail(userEmail, subject, html);
  }

  /**
   * Strip HTML tags to create plain text version
   * @param {string} html - HTML content
   * @returns {string} Plain text content
   */
  stripHtml(html) {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  /**
   * Send bulk emails (for newsletters, announcements, etc.)
   * @param {Array} recipients - Array of email addresses
   * @param {string} subject - Email subject
   * @param {string} html - HTML content
   * @param {number} batchSize - Number of emails to send per batch (default: 10)
   */
  async sendBulkEmail(recipients, subject, html, batchSize = 10) {
    const results = [];
    const batches = this.chunkArray(recipients, batchSize);

    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      console.log(`Sending batch ${i + 1}/${batches.length} (${batch.length} emails)`);
      
      const batchPromises = batch.map(email => 
        this.sendEmail(email, subject, html)
      );
      
      const batchResults = await Promise.allSettled(batchPromises);
      results.push(...batchResults);
      
      // Add delay between batches to avoid rate limiting
      if (i < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  /**
   * Split array into chunks
   * @param {Array} array - Array to chunk
   * @param {number} size - Chunk size
   * @returns {Array} Array of chunks
   */
  chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

module.exports = new EmailService();
