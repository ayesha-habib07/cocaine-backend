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

// GET /api/newsletter/subscribers - Admin only
exports.getSubscribers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search || '';
  const source = req.query.source || '';
  const confirmed = req.query.confirmed;

  const query = {};
  
  if (search) {
    query.$or = [
      { email: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } }
    ];
  }
  
  if (source) {
    query.source = source;
  }
  
  if (confirmed !== undefined) {
    query.isConfirmed = confirmed === 'true';
  }

  const skip = (page - 1) * limit;

  const subscribers = await NewsletterSubscriber.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await NewsletterSubscriber.countDocuments(query);
  const totalPages = Math.ceil(total / limit);

  res.json({
    success: true,
    data: {
      subscribers,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }
  });
});

// GET /api/newsletter/stats - Admin only
exports.getNewsletterStats = asyncHandler(async (req, res) => {
  const totalSubscribers = await NewsletterSubscriber.countDocuments();
  const confirmedSubscribers = await NewsletterSubscriber.countDocuments({ isConfirmed: true });
  const unconfirmedSubscribers = await NewsletterSubscriber.countDocuments({ isConfirmed: false });
  
  // Get subscribers by source
  const sourceStats = await NewsletterSubscriber.aggregate([
    {
      $group: {
        _id: '$source',
        count: { $sum: 1 }
      }
    }
  ]);

  // Get recent subscriptions (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentSubscriptions = await NewsletterSubscriber.countDocuments({
    createdAt: { $gte: thirtyDaysAgo }
  });

  res.json({
    success: true,
    data: {
      totalSubscribers,
      confirmedSubscribers,
      unconfirmedSubscribers,
      sourceStats,
      recentSubscriptions
    }
  });
});

// POST /api/newsletter/send - Admin only
exports.sendNewsletter = asyncHandler(async (req, res) => {
  const { subject, content, recipientEmails, sendToAll = false } = req.body;

  if (!subject || !content) {
    throw new AppError('Subject and content are required', 400);
  }

  let emailsToSend = [];
  
  if (sendToAll) {
    const subscribers = await NewsletterSubscriber.find({ isConfirmed: true });
    emailsToSend = subscribers.map(sub => sub.email);
  } else if (recipientEmails && recipientEmails.length > 0) {
    emailsToSend = recipientEmails;
  } else {
    throw new AppError('Either sendToAll must be true or recipientEmails must be provided', 400);
  }

  if (emailsToSend.length === 0) {
    throw new AppError('No valid recipients found', 400);
  }

  // Send emails
  const results = {
    totalSent: 0,
    failed: 0,
    errors: []
  };

  for (const email of emailsToSend) {
    try {
      await emailService.sendEmail(email, subject, content);
      results.totalSent++;
    } catch (error) {
      results.failed++;
      results.errors.push({ email, error: error.message });
    }
  }

  res.json({
    success: true,
    message: `Newsletter sent successfully. ${results.totalSent} emails sent, ${results.failed} failed.`,
    data: results
  });
});

// DELETE /api/newsletter/subscribers/:id - Admin only
exports.deleteSubscriber = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const subscriber = await NewsletterSubscriber.findByIdAndDelete(id);
  if (!subscriber) {
    throw new AppError('Subscriber not found', 404);
  }

  res.json({
    success: true,
    message: 'Subscriber deleted successfully'
  });
});

// PUT /api/newsletter/subscribers/:id - Admin only
exports.updateSubscriber = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, isConfirmed } = req.body;

  const updateData = {};
  if (name !== undefined) updateData.name = name;
  if (email !== undefined) updateData.email = email.toLowerCase().trim();
  if (isConfirmed !== undefined) {
    updateData.isConfirmed = isConfirmed;
    if (isConfirmed) {
      updateData.confirmedAt = new Date();
    }
  }

  const subscriber = await NewsletterSubscriber.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  );

  if (!subscriber) {
    throw new AppError('Subscriber not found', 404);
  }

  res.json({
    success: true,
    message: 'Subscriber updated successfully',
    data: subscriber
  });
});


