const Product = require('../../models/Product');
const Category = require('../../models/Category');
const { PRICING_TIERS, USER_ROLES } = require('../../types/user');

// Get all products with optional filtering
const getProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      minPrice, 
      maxPrice, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Validate and sanitize pagination parameters
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.max(1, parseInt(limit)); // Ensure limit is at least 1

    // Build filter object
    const filter = { isActive: true, status: 'active' };
    
    if (category) {
      filter.category = category;
    }
    
    if (minPrice || maxPrice) {
      filter['pricing.retail'] = {};
      if (minPrice) filter['pricing.retail'].$gte = parseFloat(minPrice);
      if (maxPrice) filter['pricing.retail'].$lte = parseFloat(maxPrice);
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort(sort)
      .limit(limitNum)
      .skip((pageNum - 1) * limitNum)
      .lean();

    // Adjust pricing based on user role
    const userRole = req.user?.role || USER_ROLES.GUEST;
    const pricingTier = PRICING_TIERS[userRole] || 'retail';
    
    const adjustedProducts = products.map(product => {
      // Create simplified pricing structure for frontend
      const simplifiedPricing = {
        distributor: product.pricing.distributor,
        wholesale: product.pricing.wholesale,
        retail: product.pricing.retail
      };
      
      // Extract current price from standardized pricing structure
      // Handle both nested structure (new) and flat structure (old)
      let currentPrice = 0;
      if (typeof product.pricing?.retail === 'object' && product.pricing.retail['12pack']) {
        // New nested structure
        currentPrice = product.pricing.retail['12pack'];
      } else if (typeof product.pricing?.retail === 'number') {
        // Old flat structure
        currentPrice = product.pricing.retail;
      }
      
      return {
        ...product,
        pricing: simplifiedPricing,
        pricingTier,
        currentPrice
      };
    });

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: {
        products: adjustedProducts,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalProducts: total,
          hasNext: pageNum < Math.ceil(total / limitNum),
          hasPrev: pageNum > 1
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

// Get single product
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const product = await Product.findOne({ 
      _id: id, 
      isActive: true, 
      status: 'active' 
    }).populate('category', 'name slug');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Adjust pricing based on user role
    const userRole = req.user?.role || USER_ROLES.GUEST;
    const pricingTier = PRICING_TIERS[userRole] || 'retail';
    
    const baseRetailPrice = product.pricing.retail;
    
    // Create simplified pricing structure for frontend
    const simplifiedPricing = {
      distributor: product.pricing.distributor,
      wholesale: product.pricing.wholesale,
      retail: product.pricing.retail
    };
    
    // Handle both old and new pricing structures for currentPrice
    let currentPrice = 0;
    if (typeof product.pricing.retail === 'object' && product.pricing.retail['12pack']) {
      // New nested structure
      currentPrice = product.pricing.retail['12pack'];
    } else if (typeof product.pricing.retail === 'number') {
      // Old flat structure
      currentPrice = product.pricing.retail;
    }
    
    const adjustedProduct = {
      ...product.toObject(),
      pricing: simplifiedPricing,
      pricingTier,
      currentPrice
    };

    res.json({
      success: true,
      data: { product: adjustedProduct }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// Create product (Admin only)
const createProduct = async (req, res) => {
  try {
    const productData = req.body;
    
    // Check if category exists
    const category = await Category.findById(productData.category);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category not found'
      });
    }

    productData.categoryType = category.name.toLowerCase();
    
    const product = new Product(productData);
    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// Update product (Admin only)
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const product = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

// Delete product (Admin only)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndUpdate(
      id,
      { isActive: false, status: 'discontinued' },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
      error: error.message
    });
  }
};

// Get products by category
const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const products = await Product.findByCategory(categoryId)
      .populate('category', 'name slug')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Adjust pricing based on user role
    const userRole = req.user?.role || USER_ROLES.GUEST;
    const pricingTier = PRICING_TIERS[userRole] || 'retail';
    
    const adjustedProducts = products.map(product => {
      // Create simplified pricing structure for frontend
      const simplifiedPricing = {
        distributor: product.pricing.distributor,
        wholesale: product.pricing.wholesale,
        retail: product.pricing.retail
      };
      
      // Extract current price from standardized pricing structure
      // Handle both nested structure (new) and flat structure (old)
      let currentPrice = 0;
      if (typeof product.pricing?.retail === 'object' && product.pricing.retail['12pack']) {
        // New nested structure
        currentPrice = product.pricing.retail['12pack'];
      } else if (typeof product.pricing?.retail === 'number') {
        // Old flat structure
        currentPrice = product.pricing.retail;
      }
      
      return {
        ...product,
        pricing: simplifiedPricing,
        pricingTier,
        currentPrice
      };
    });

    const total = await Product.countDocuments({ 
      category: categoryId, 
      isActive: true, 
      status: 'active' 
    });

    res.json({
      success: true,
      data: {
        products: adjustedProducts,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProducts: total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products by category',
      error: error.message
    });
  }
};

// Get featured products
const getFeaturedProducts = async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const products = await Product.findFeatured()
      .populate('category', 'name slug')
      .limit(parseInt(limit))
      .lean();

    // Adjust pricing based on user role
    const userRole = req.user?.role || USER_ROLES.GUEST;
    const pricingTier = PRICING_TIERS[userRole] || 'retail';
    
    const adjustedProducts = products.map(product => {
      // Create simplified pricing structure for frontend
      const simplifiedPricing = {
        distributor: product.pricing.distributor,
        wholesale: product.pricing.wholesale,
        retail: product.pricing.retail
      };
      
      // Extract current price from standardized pricing structure
      // Handle both nested structure (new) and flat structure (old)
      let currentPrice = 0;
      if (typeof product.pricing?.retail === 'object' && product.pricing.retail['12pack']) {
        // New nested structure
        currentPrice = product.pricing.retail['12pack'];
      } else if (typeof product.pricing?.retail === 'number') {
        // Old flat structure
        currentPrice = product.pricing.retail;
      }
      
      return {
        ...product,
        pricing: simplifiedPricing,
        pricingTier,
        currentPrice
      };
    });

    res.json({
      success: true,
      data: { products: adjustedProducts }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch featured products',
      error: error.message
    });
  }
};

// Search products
const searchProducts = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const filter = {
      isActive: true,
      status: 'active',
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ]
    };

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Adjust pricing based on user role
    const userRole = req.user?.role || USER_ROLES.GUEST;
    const pricingTier = PRICING_TIERS[userRole] || 'retail';
    
    const adjustedProducts = products.map(product => {
      // Create simplified pricing structure for frontend
      const simplifiedPricing = {
        distributor: product.pricing.distributor,
        wholesale: product.pricing.wholesale,
        retail: product.pricing.retail
      };
      
      // Extract current price from standardized pricing structure
      // Handle both nested structure (new) and flat structure (old)
      let currentPrice = 0;
      if (typeof product.pricing?.retail === 'object' && product.pricing.retail['12pack']) {
        // New nested structure
        currentPrice = product.pricing.retail['12pack'];
      } else if (typeof product.pricing?.retail === 'number') {
        // Old flat structure
        currentPrice = product.pricing.retail;
      }
      
      return {
        ...product,
        pricing: simplifiedPricing,
        pricingTier,
        currentPrice
      };
    });

    const total = await Product.countDocuments(filter);

    res.json({
      success: true,
      data: {
        products: adjustedProducts,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalProducts: total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to search products',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
  getFeaturedProducts,
  searchProducts
};
