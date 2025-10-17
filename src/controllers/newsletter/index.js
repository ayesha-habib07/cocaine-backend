const NewsletterSubscriber = require('../../models/NewsletterSubscriber');
const { asyncHandler } = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const emailService = require('../../services/email/emailService');

// POST /api/newsletter/subscribe
exports.subscribe = asyncHandler(async (req, res) => {
  const { name, email, source = 'footer' } = req.body || {};

  if (!email) {
    throw new AppError('Email is required', 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();

  let subscriber = await NewsletterSubscriber.findOne({ email: normalizedEmail });
  if (subscriber) {
    return res.status(200).json({ success: true, alreadySubscribed: true, message: 'You are already subscribed' });
  }

  subscriber = await NewsletterSubscriber.create({
    name: name ? String(name).trim() : undefined,
    email: normalizedEmail,
    source
  });

  // Fire-and-forget confirmation email (non-blocking)
  try {
    const safeName = name ? String(name).trim() : '';
    const greeting = safeName ? `, ${safeName}` : '';
    const html = `<div><h2>Thanks for subscribing${greeting}!</h2><p>You will now receive updates and offers.</p></div>`;
    await emailService.sendEmail(normalizedEmail, 'Subscription confirmed', html);
    await NewsletterSubscriber.updateOne({ _id: subscriber._id }, { isConfirmed: true, confirmedAt: new Date() });
  } catch (e) {
    // Log only; do not fail subscription if email fails
    console.error('Newsletter confirmation email failed:', e.message);
  }

  return res.status(201).json({ success: true, message: 'Subscribed successfully' });
});


