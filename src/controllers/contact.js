const emailService = require('../services/email/emailService');

function isValidEmail(email) {
  return /^(?:[a-zA-Z0-9_'^&+{}-]+(?:\.[a-zA-Z0-9_'^&+{}-]+)*|"(?:[^"\\]|\\.)+")@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/.test(String(email || '').toLowerCase());
}

exports.sendContactEmail = async (req, res) => {
  try {
    const { firstName, lastName, email, contactNumber, message } = req.body || {};

    const errors = {};
    if (!firstName || String(firstName).trim().length < 2) errors.firstName = 'First name is required';
    if (!email || !isValidEmail(email)) errors.email = 'Valid email is required';
    if (!message || String(message).trim().length < 5) errors.message = 'Message is required';

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, errors });
    }

    const safe = (v) => String(v || '').toString();
    const fullName = [safe(firstName), safe(lastName)].filter(Boolean).join(' ');

    const subject = `New contact inquiry from ${fullName || 'Website Visitor'}`;
    const html = `
      <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;padding:20px;background:#ffffff;border:1px solid #eee;border-radius:8px;">
        <h2 style="margin:0 0 16px 0;color:#111">New Contact Message</h2>
        <table style="width:100%;border-collapse:collapse">
          <tr>
            <td style="padding:8px 0;color:#555;width:160px">Name</td>
            <td style="padding:8px 0;color:#111;font-weight:600">${fullName || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#555">Email</td>
            <td style="padding:8px 0;color:#111;font-weight:600">${safe(email)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#555">Contact Number</td>
            <td style="padding:8px 0;color:#111">${safe(contactNumber) || 'N/A'}</td>
          </tr>
        </table>
        <hr style="border:none;border-top:1px solid #eee;margin:16px 0" />
        <div>
          <div style="color:#555;margin-bottom:6px">Message</div>
          <div style="white-space:pre-wrap;color:#111;line-height:1.5">${safe(message)}</div>
        </div>
      </div>
    `;

    // Send to sales inbox
    const to = 'sales@hypebeverages.com';
    const result = await emailService.sendEmail(to, subject, html);
    if (!result?.success) {
      return res.status(500).json({ success: false, error: result?.error || 'Failed to send email' });
    }

    return res.status(200).json({ success: true, message: 'Message sent successfully' });
  } catch (error) {
    console.error('Contact send error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
};


