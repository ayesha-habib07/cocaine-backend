const express = require('express');
const router = express.Router();
const { 
  subscribe, 
  getSubscribers, 
  getNewsletterStats, 
  sendNewsletter, 
  deleteSubscriber, 
  updateSubscriber 
} = require('../controllers/newsletter');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.post('/subscribe', subscribe);

// Admin routes
router.use(authenticate);
router.use(authorize('admin'));

router.get('/subscribers', getSubscribers);
router.get('/stats', getNewsletterStats);
router.post('/send', sendNewsletter);
router.delete('/subscribers/:id', deleteSubscriber);
router.put('/subscribers/:id', updateSubscriber);

module.exports = router;


