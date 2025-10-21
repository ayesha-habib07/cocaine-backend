const mongoose = require('mongoose');
const { PRODUCT_CATEGORIES, PRODUCT_STATUS, PRICING_TIERS } = require('../types/product');

const productSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [100, 'Product name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: [true, 'Product slug is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Product description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  shortDescription: {
    type: String,
    required: [true, 'Short description is required'],
    trim: true,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },

  // Additional identifiers and attributes
  ASIN: { type: String, trim: true },
  size: { type: String, trim: true },

  // Category and Classification
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Product category is required']
  },
  categoryType: {
    type: String,
    enum: Object.values(PRODUCT_CATEGORIES),
    required: [true, 'Category type is required']
  },

  // Pricing - Different prices for different user types and pack sizes
  pricing: {
    distributor: {
      '12pack': {
        type: Number,
        required: [true, 'Distributor 12-pack price is required'],
        min: [0, 'Price cannot be negative']
      },
      '24pack': {
        type: Number,
        required: [true, 'Distributor 24-pack price is required'],
        min: [0, 'Price cannot be negative']
      }
    },
    wholesale: {
      '12pack': {
        type: Number,
        required: [true, 'Wholesale 12-pack price is required'],
        min: [0, 'Price cannot be negative']
      },
      '24pack': {
        type: Number,
        required: [true, 'Wholesale 24-pack price is required'],
        min: [0, 'Price cannot be negative']
      }
    },
    retail: {
      '12pack': {
        type: Number,
        required: [true, 'Retail 12-pack price is required'],
        min: [0, 'Price cannot be negative']
      },
      '24pack': {
        type: Number,
        required: [true, 'Retail 24-pack price is required'],
        min: [0, 'Price cannot be negative']
      }
    }
  },

  // Pack Pricing - Different pack sizes with different pricing tiers
  packPricing: {
    twelvePackCarton: {
      distributor: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      },
      wholesale: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      },
      retail: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      }
    },
    twentyFourPackCarton: {
      distributor: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      },
      wholesale: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      },
      retail: {
        type: Number,
        min: [0, 'Price cannot be negative'],
        default: 0
      }
    }
  },

  // Inventory
  sku: {
    type: String,
    required: [true, 'SKU is required'],
    unique: true,
    trim: true,
    uppercase: true
  },
  stock: {
    type: Number,
    required: [true, 'Stock quantity is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  minStockLevel: {
    type: Number,
    default: 5,
    min: [0, 'Minimum stock level cannot be negative']
  },
  maxStockLevel: {
    type: Number,
    min: [0, 'Maximum stock level cannot be negative']
  },

  // Product Status
  status: {
    type: String,
    enum: Object.values(PRODUCT_STATUS),
    default: PRODUCT_STATUS.ACTIVE
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isFeatured: {
    type: Boolean,
    default: false
  },

  // Images
  images: [{
    url: {
      type: String,
      required: true,
      trim: true
    },
    alt: {
      type: String,
      trim: true
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    sortOrder: {
      type: Number,
      default: 0
    }
  }],

  // Rich image assets matching frontend constants structure
  imageAssets: {
    main: { type: String, trim: true },
    thumbnail: { type: String, trim: true },
    can_front: { type: String, trim: true },
    can_back: { type: String, trim: true },
    can_fruits: { type: String, trim: true },
    can_carton: { type: String, trim: true },
    ingredients: { type: String, trim: true },
    gallery: [{ type: String, trim: true }]
  },

  // Product Specifications
  specifications: {
    weight: {
      value: Number,
      unit: { type: String, default: 'kg' }
    },
    dimensions: {
      length: Number,
      width: Number,
      height: Number,
      unit: { type: String, default: 'cm' }
    },
    color: String,
    material: String,
    brand: String,
    model: String
  },

  // Additional content
  ingredients: [{ type: String, trim: true }],
  features: [{ type: String, trim: true }],

  // SEO
  metaTitle: {
    type: String,
    trim: true,
    maxlength: [60, 'Meta title cannot exceed 60 characters']
  },
  metaDescription: {
    type: String,
    trim: true,
    maxlength: [160, 'Meta description cannot exceed 160 characters']
  },
  tags: [{
    type: String,
    trim: true
  }],

  // Sales Information
  totalSold: {
    type: Number,
    default: 0,
    min: [0, 'Total sold cannot be negative']
  },
  averageRating: {
    type: Number,
    default: 0,
    min: [0, 'Average rating cannot be less than 0'],
    max: [5, 'Average rating cannot be more than 5']
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: [0, 'Review count cannot be negative']
  },

  // Discount Information
  discount: {
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      default: 'percentage'
    },
    value: {
      type: Number,
      min: [0, 'Discount value cannot be negative']
    },
    startDate: Date,
    endDate: Date,
    isActive: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Indexes
// Note: `unique: true` on `slug` and `sku` already create indexes
productSchema.index({ category: 1 });
productSchema.index({ categoryType: 1 });
productSchema.index({ status: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ 'pricing.retail': 1 });
productSchema.index({ tags: 1 });

// Pre-save middleware to generate slug
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

// Instance method to get price based on user type and pack size
productSchema.methods.getPrice = function(userType = 'retail', packSize = '12pack') {
  const pricingTier = userType === 'distributor' ? 'distributor' : 
                     userType === 'wholesaler' ? 'wholesale' : 'retail';
  
  return this.pricing[pricingTier][packSize] || 0;
};

// Instance method to get pack price based on user type and pack size
productSchema.methods.getPackPrice = function(packSize, userType = 'retail') {
  const pricingTier = userType === 'distributor' ? 'distributor' : 
                     userType === 'wholesaler' ? 'wholesale' : 'retail';
  
  if (packSize === 'twelvePackCarton' && this.packPricing.twelvePackCarton) {
    return this.packPricing.twelvePackCarton[pricingTier] || 0;
  }
  
  if (packSize === 'twentyFourPackCarton' && this.packPricing.twentyFourPackCarton) {
    return this.packPricing.twentyFourPackCarton[pricingTier] || 0;
  }
  
  return 0;
};

// Instance method to check if product is in stock
productSchema.methods.isInStock = function() {
  return this.stock > 0 && this.status === PRODUCT_STATUS.ACTIVE;
};

// Instance method to get primary image
productSchema.methods.getPrimaryImage = function() {
  const primaryImage = this.images.find(img => img.isPrimary);
  return primaryImage || this.images[0] || null;
};

// Static method to find products by category
productSchema.statics.findByCategory = function(categoryId) {
  return this.find({ category: categoryId, isActive: true, status: PRODUCT_STATUS.ACTIVE });
};

// Static method to find featured products
productSchema.statics.findFeatured = function() {
  return this.find({ isFeatured: true, isActive: true, status: PRODUCT_STATUS.ACTIVE });
};

module.exports = mongoose.model('Product', productSchema);
