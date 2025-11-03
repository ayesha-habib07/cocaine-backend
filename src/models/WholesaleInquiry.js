const mongoose = require('mongoose');

const WholesaleInquirySchema = new mongoose.Schema({
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  company: { type: String, required: true, trim: true },
  website: { type: String, trim: true },
  address: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  zip: { type: String, required: true, trim: true },
  country: { type: String, required: true, trim: true },
  businessType: { type: String, required: true, trim: true },
  message: { type: String, trim: true },
  source: { type: String, trim: true, default: 'wholesale-page' },
  status: { type: String, enum: ['new', 'accepted', 'rejected'], default: 'new' },
}, { timestamps: true });

module.exports = mongoose.model('WholesaleInquiry', WholesaleInquirySchema);


