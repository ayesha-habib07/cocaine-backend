const mongoose = require('mongoose');

const distributorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  contact: {
    type: String,
    required: false,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  coordinates: {
    lat: {
      type: Number,
      required: true
    },
    lng: {
      type: Number,
      required: true
    }
  },
  type: {
    type: String,
    enum: ['distributor', 'store'],
    default: 'distributor'
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  email: {
    type: String,
    required: false,
    trim: true,
    lowercase: true
  },
  website: {
    type: String,
    required: false,
    trim: true
  },
  description: {
    type: String,
    required: false,
    trim: true
  }
}, {
  timestamps: true
});

// Index for better query performance
distributorSchema.index({ status: 1, type: 1 });
distributorSchema.index({ coordinates: '2dsphere' });

module.exports = mongoose.model('Distributor', distributorSchema);
