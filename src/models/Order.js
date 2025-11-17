const mongoose = require('mongoose');
const { ORDER_STATUS, PAYMENT_STATUS, PAYMENT_METHODS, SHIPPING_METHODS } = require('../types/order');
const { USER_ROLES } = require('../types/user');

const orderSchema = new mongoose.Schema({
  // Order Identification
  orderNumber: {
    type: String,
    required: [true, 'Order number is required'],
    unique: true,
    trim: true
  },

  // Customer Information
  customer: {
    // For registered users
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: function() {
        return this.customerType === 'registered';
      }
    },
    // For guest users
    guestInfo: {
      firstName: {
        type: String,
        required: function() {
          return this.customerType === 'guest';
        },
        trim: true
      },
      lastName: {
        type: String,
        required: function() {
          return this.customerType === 'guest';
        },
        trim: true
      },
      email: {
        type: String,
        required: function() {
          return this.customerType === 'guest';
        },
        lowercase: true,
        trim: true
      },
      phone: {
        type: String,
        required: function() {
          return this.customerType === 'guest';
        },
        trim: true
      }
    },
    customerType: {
      type: String,
      enum: ['registered', 'guest'],
      required: [true, 'Customer type is required']
    },
    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      required: [true, 'User role is required']
    }
  },

  // Order Items
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product is required']
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    productSku: {
      type: String,
      required: [true, 'Product SKU is required'],
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1']
    },
    unitPrice: {
      type: Number,
      required: [true, 'Unit price is required'],
      min: [0, 'Unit price cannot be negative']
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: [0, 'Total price cannot be negative']
    },
    pricingTier: {
      type: String,
      enum: ['distributor', 'wholesale', 'retail'],
      required: [true, 'Pricing tier is required']
    }
  }],

  // Pricing Summary
  pricing: {
    subtotal: {
      type: Number,
      required: [true, 'Subtotal is required'],
      min: [0, 'Subtotal cannot be negative']
    },
    tax: {
      type: Number,
      default: 0,
      min: [0, 'Tax cannot be negative']
    },
    shipping: {
      type: Number,
      default: 0,
      min: [0, 'Shipping cannot be negative']
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, 'Discount cannot be negative']
    },
    total: {
      type: Number,
      required: [true, 'Total is required'],
      min: [0, 'Total cannot be negative']
    }
  },

  // Shipping Information
  shipping: {
    method: {
      type: String,
      enum: Object.values(SHIPPING_METHODS),
      required: [true, 'Shipping method is required']
    },
    address: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      company: { type: String, trim: true },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      zipCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: 'US' },
      phone: { type: String, trim: true }
    },
    trackingNumber: {
      type: String,
      trim: true
    },
    estimatedDelivery: Date,
    actualDelivery: Date
  },

  // Billing Information
  billing: {
    address: {
      firstName: { type: String, required: true, trim: true },
      lastName: { type: String, required: true, trim: true },
      company: { type: String, trim: true },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      zipCode: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true, default: 'US' },
      phone: { type: String, trim: true }
    },
    sameAsShipping: {
      type: Boolean,
      default: true
    }
  },

  // Payment Information
  payment: {
    method: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: [true, 'Payment method is required']
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING
    },
    transactionId: {
      type: String,
      trim: true
    },
    paymentIntentId: {
      type: String,
      trim: true
    },
    squarePaymentId: {
      type: String,
      trim: true
    },
    squarePaymentStatus: {
      type: String,
      enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELED']
    },
    paidAt: Date,
    refundedAt: Date,
    refundAmount: {
      type: Number,
      min: [0, 'Refund amount cannot be negative']
    }
  },

  // Order Status
  status: {
    type: String,
    enum: Object.values(ORDER_STATUS),
    default: ORDER_STATUS.PROCESSING
  },

  // Additional Information
  notes: {
    customer: {
      type: String,
      trim: true,
      maxlength: [500, 'Customer notes cannot exceed 500 characters']
    },
    admin: {
      type: String,
      trim: true,
      maxlength: [500, 'Admin notes cannot exceed 500 characters']
    }
  },

  // Timestamps
  statusHistory: [{
    status: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: {
      type: String,
      trim: true
    }
  }]
}, {
  timestamps: true
});

// Indexes
// Note: `unique: true` on `orderNumber` already creates an index
orderSchema.index({ 'customer.userId': 1 });
orderSchema.index({ 'customer.guestInfo.email': 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ createdAt: -1 });

// Pre-save middleware to generate order number
orderSchema.pre('save', async function(next) {
  try {
    if (this.isNew && (!this.orderNumber || this.orderNumber === 'TEMP')) {
      // Generate order number in format COCAINE-******* ensuring uniqueness
      let unique = false;
      let candidate;
      let attempts = 0;
      const maxAttempts = 10;
      
      while (!unique && attempts < maxAttempts) {
        const rand = Math.floor(1000000 + Math.random() * 9000000); // 7 digits
        candidate = `COCAINE-${rand}`;
        // eslint-disable-next-line no-await-in-loop
        const exists = await this.constructor.exists({ orderNumber: candidate });
        if (!exists) unique = true;
        attempts++;
      }
      
      if (!unique) {
        return next(new Error('Failed to generate unique order number'));
      }
      
      this.orderNumber = candidate;
    }
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-save middleware to update status history
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date()
    });
  }
  next();
});

// Instance method to calculate totals
orderSchema.methods.calculateTotals = function() {
  this.pricing.subtotal = this.items.reduce((sum, item) => sum + item.totalPrice, 0);
  // No tax in total calculation
  this.pricing.tax = 0;
  this.pricing.total = this.pricing.subtotal + this.pricing.shipping - this.pricing.discount;
  return this.pricing;
};

// Instance method to check if order can be cancelled
orderSchema.methods.canBeCancelled = function() {
  return this.status === ORDER_STATUS.PROCESSING || this.status === ORDER_STATUS.SHIPPED;
};

// Instance method to get customer name
orderSchema.methods.getCustomerName = async function() {
  if (this.customer.customerType === 'registered' && this.customer.userId) {
    await this.populate('customer.userId', 'firstName lastName');
    return `${this.customer.userId.firstName} ${this.customer.userId.lastName}`;
  }
  return `${this.customer.guestInfo?.firstName || ''} ${this.customer.guestInfo?.lastName || ''}`.trim();
};

// Instance method to get customer email
orderSchema.methods.getCustomerEmail = async function() {
  if (this.customer.customerType === 'registered' && this.customer.userId) {
    await this.populate('customer.userId', 'email');
    return this.customer.userId.email;
  }
  return this.customer.guestInfo?.email || '';
};

// Static method to find orders by user
orderSchema.statics.findByUser = function(userId) {
  return this.find({ 'customer.userId': userId }).sort({ createdAt: -1 });
};

// Static method to find orders by guest email
orderSchema.statics.findByGuestEmail = function(email) {
  return this.find({ 'customer.guestInfo.email': email }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Order', orderSchema);
