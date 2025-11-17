const mongoose = require('mongoose');

const newsletterSubscriberSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/, 'Please enter a valid email']
  },
  source: {
    type: String,
    trim: true,
    default: 'footer'
  },
  isConfirmed: {
    type: Boolean,
    default: false
  },
  confirmedAt: Date
}, {
  timestamps: true
});

// Note: `unique: true` on `email` already creates an index, so no need for explicit index

module.exports = mongoose.model('NewsletterSubscriber', newsletterSubscriberSchema);


