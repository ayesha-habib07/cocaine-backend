const User = require('../../models/User');
const Product = require('../../models/Product');
const Order = require('../../models/Order');
const Category = require('../../models/Category');
const { ORDER_STATUS } = require('../../types/order');
const emailService = require('../../services/email/emailService');

// Get admin dashboard stats
const getDashboard = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      recentOrders,
      lowStockProducts
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Product.countDocuments({ isActive: true }),
      // Count orders that have been paid (payment.status === 'completed') and are not cancelled
      // This matches the revenue calculation for consistency
      Order.countDocuments({ 
        'payment.status': 'completed',
        status: { $ne: 'cancelled' }
      }),
      // Calculate revenue from orders that have been paid (payment.status === 'completed')
      // and are not cancelled
      Order.aggregate([
        { 
          $match: { 
            'payment.status': 'completed',
            status: { $ne: 'cancelled' }
          } 
        },
        { $group: { _id: null, total: { $sum: '$pricing.total' } } }
      ]),
      Order.find()
        .populate('customer.userId', 'firstName lastName email')
        .sort({ createdAt: -1 })
        .limit(5),
      Product.find({ 
        isActive: true, 
        $expr: { $lte: ['$stock', 5] } // Use hardcoded value instead of minStockLevel
      }).limit(5)
    ]);

    const revenue = totalRevenue.length > 0 ? totalRevenue[0].total : 0;

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalRevenue: revenue
        },
        recentOrders,
        lowStockProducts
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: error.message
    });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;

    const filter = { isActive: true };
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(filter);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalUsers: total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

// Get single user
const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// Get all orders
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, customerType } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (customerType) filter['customer.customerType'] = customerType;

    const orders = await Order.find(filter)
      .populate('customer.userId', 'firstName lastName email')
      .populate('items.product', 'name images')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      data: {
        orders,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalOrders: total
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
      error: error.message
    });
  }
};

// Get single order
const getOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate('customer.userId', 'firstName lastName email')
      .populate('items.product', 'name images description');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: { order }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch order',
      error: error.message
    });
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, trackingNumber } = req.body;

    // Validate: tracking number is required when status is shipped
    if (status === ORDER_STATUS.SHIPPED && (!trackingNumber || !trackingNumber.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Tracking number is required when status is set to shipped'
      });
    }

    // Prepare update object
    const updateData = {
      status,
      $push: {
        statusHistory: {
          status,
          note: note || `Status changed to ${status}`
        }
      }
    };

    // If status is shipped, also update tracking number
    if (status === ORDER_STATUS.SHIPPED && trackingNumber) {
      updateData['shipping.trackingNumber'] = trackingNumber.trim();
      // Update the note to include tracking number
      updateData.$push.statusHistory.note = note 
        ? `${note} (Tracking: ${trackingNumber.trim()})`
        : `Status changed to ${status} (Tracking: ${trackingNumber.trim()})`;
    }

    const order = await Order.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('customer.userId', 'firstName lastName email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Send email notification to customer
    try {
      const customerEmail = await order.getCustomerEmail();
      const customerName = await order.getCustomerName();
      
      if (customerEmail) {
        const userInfo = {
          name: customerName || 'Customer',
          email: customerEmail
        };
        
        await emailService.sendOrderStatusUpdateEmail(
          customerEmail,
          {
            orderNumber: order.orderNumber,
            trackingNumber: order.shipping?.trackingNumber || null
          },
          userInfo,
          status,
          note || ''
        );
      }
    } catch (emailError) {
      console.error('Failed to send order status update email:', emailError);
      // Don't fail the request if email fails
    }

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
      error: error.message
    });
  }
};

// Set or update shipping tracking number (without changing status)
const setOrderTracking = async (req, res) => {
  try {
    const { id } = req.params;
    const { trackingNumber } = req.body;

    if (!trackingNumber || !trackingNumber.trim()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Tracking number is required' 
      });
    }

    // First get the order to know current status
    const existingOrder = await Order.findById(id);
    if (!existingOrder) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { 
        'shipping.trackingNumber': trackingNumber.trim(),
        $push: {
          statusHistory: {
            status: existingOrder.status, // Keep current status
            note: `Tracking number updated: ${trackingNumber.trim()}`
          }
        }
      },
      { new: true }
    ).populate('customer.userId', 'firstName lastName email');

    // Send email notification to customer
    try {
      const customerEmail = await order.getCustomerEmail();
      const customerName = await order.getCustomerName();
      
      if (customerEmail) {
        const userInfo = {
          name: customerName || 'Customer',
          email: customerEmail
        };
        
        await emailService.sendOrderStatusUpdateEmail(
          customerEmail,
          {
            orderNumber: order.orderNumber,
            trackingNumber: trackingNumber.trim()
          },
          userInfo,
          order.status, // Use current status, not updated_tracking
          `Tracking number updated: ${trackingNumber.trim()}`
        );
      }
    } catch (emailError) {
      console.error('Failed to send tracking update email:', emailError);
      // Don't fail the request if email fails
    }

    res.json({ success: true, message: 'Tracking number updated', data: { order } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update tracking', error: error.message });
  }
};

// Update order number
const updateOrderNumber = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderNumber } = req.body;

    if (!orderNumber || orderNumber.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'Order number is required' 
      });
    }

    // Check if order number already exists
    const existingOrder = await Order.findOne({ 
      orderNumber: orderNumber.trim(),
      _id: { $ne: id }
    });

    if (existingOrder) {
      return res.status(400).json({ 
        success: false, 
        message: 'Order number already exists' 
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { orderNumber: orderNumber.trim() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, message: 'Order number updated', data: { order } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update order number', error: error.message });
  }
};

// Get all products
const getProducts = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status, search, includeInactive } = req.query;

    const filter = { isActive: true }; // By default, only show active products
    // If explicitly requested, show all products (including inactive)
    if (includeInactive === 'true' || includeInactive === true) {
      delete filter.isActive;
    }
    
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(filter)
      .populate('category', 'name slug')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(filter);

    // Normalize pricing structure to ensure all pack sizes are present
    const normalizedProducts = products.map(product => {
      const productObj = product.toObject ? product.toObject() : product;
      // Initialize pricing if it doesn't exist
      if (!productObj.pricing) {
        productObj.pricing = {};
      }
      // Ensure all pricing tiers have all pack sizes
      ['distributor', 'wholesale', 'retail'].forEach(tier => {
        if (!productObj.pricing[tier]) {
          productObj.pricing[tier] = {};
        }
        // Ensure all pack sizes are present, defaulting to 0 if missing
        productObj.pricing[tier] = {
          '6pack': productObj.pricing[tier]['6pack'] !== undefined && productObj.pricing[tier]['6pack'] !== null 
            ? Number(productObj.pricing[tier]['6pack']) 
            : 0,
          '12pack': productObj.pricing[tier]['12pack'] !== undefined && productObj.pricing[tier]['12pack'] !== null 
            ? Number(productObj.pricing[tier]['12pack']) 
            : 0,
          '24pack': productObj.pricing[tier]['24pack'] !== undefined && productObj.pricing[tier]['24pack'] !== null 
            ? Number(productObj.pricing[tier]['24pack']) 
            : 0
        };
      });
      return productObj;
    });

    res.json({
      success: true,
      data: {
        products: normalizedProducts,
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
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

// Get single product
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Normalize pricing structure to ensure all pack sizes are present
    const productObj = product.toObject ? product.toObject() : product;
    ['distributor', 'wholesale', 'retail'].forEach(tier => {
      if (productObj.pricing && productObj.pricing[tier]) {
        productObj.pricing[tier] = {
          '6pack': productObj.pricing[tier]['6pack'] ?? 0,
          '12pack': productObj.pricing[tier]['12pack'] ?? 0,
          '24pack': productObj.pricing[tier]['24pack'] ?? 0
        };
      }
    });

    res.json({
      success: true,
      data: { product: productObj }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// Create product
const createProduct = async (req, res) => {
  try {
    const productData = req.body;

    // Ensure categoryType is normalized and Category ref is set
    if (productData.categoryType && !productData.category) {
      const normalizedType = String(productData.categoryType).toLowerCase().trim();
      // Map nonSugar to sugar free (backend enum uses 'sugar free')
      const categoryType = normalizedType === 'nonsugar' || normalizedType === 'non-sugar' ? 'sugar free' : normalizedType;

      // Find or create Category by name
      let category = await Category.findOne({ name: new RegExp(`^${categoryType}$`, 'i') });
      if (!category) {
        // Provide required fields to satisfy Category schema
        category = new Category({
          name: categoryType,
          slug: categoryType.replace(/\s+/g, '-'),
          description: `${categoryType} products`,
          image: '/assets/logo/hype - original1.svg'
        });
        await category.save();
      }
      productData.category = category._id;
      productData.categoryType = categoryType;
    }

    const product = new Product(productData);
    await product.save();

    // Normalize pricing structure to ensure all pack sizes are present
    const productObj = product.toObject ? product.toObject() : product;
    ['distributor', 'wholesale', 'retail'].forEach(tier => {
      if (productObj.pricing && productObj.pricing[tier]) {
        productObj.pricing[tier] = {
          '6pack': productObj.pricing[tier]['6pack'] ?? 0,
          '12pack': productObj.pricing[tier]['12pack'] ?? 0,
          '24pack': productObj.pricing[tier]['24pack'] ?? 0
        };
      }
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product: productObj }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create product',
      error: error.message
    });
  }
};

// Update product
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Normalize category if only categoryType provided
    if (updateData.categoryType && !updateData.category) {
      const normalizedType = String(updateData.categoryType).toLowerCase().trim();
      const categoryType = normalizedType === 'nonsugar' || normalizedType === 'non-sugar' ? 'sugar free' : normalizedType;
      let category = await Category.findOne({ name: new RegExp(`^${categoryType}$`, 'i') });
      if (!category) {
        // Provide required fields to satisfy Category schema
        category = new Category({
          name: categoryType,
          slug: categoryType.replace(/\s+/g, '-'),
          description: `${categoryType} products`,
          image: '/assets/categories/default.png'
        });
        await category.save();
      }
      updateData.category = category._id;
      updateData.categoryType = categoryType;
    }

    // Ensure pricing structure has all pack sizes explicitly set
    // First, get the existing product to preserve any existing pricing values
    const existingProduct = await Product.findById(id);
    
    // Always ensure pricing structure exists and has all pack sizes
    if (!updateData.pricing) {
      updateData.pricing = {};
    }
    
    // Build complete pricing structure with all pack sizes for all tiers
    const completePricing = {};
    ['distributor', 'wholesale', 'retail'].forEach(tier => {
      const existingTier = existingProduct?.pricing?.[tier] || {};
      const updateTier = updateData.pricing[tier] || {};
      
      // Always include all pack sizes, prioritizing update values, then existing, then 0
      // Use != null to preserve 0 values (checks for both undefined and null)
      completePricing[tier] = {
        '6pack': updateTier['6pack'] != null
          ? Number(updateTier['6pack']) 
          : (existingTier['6pack'] != null 
              ? Number(existingTier['6pack']) 
              : 0),
        '12pack': updateTier['12pack'] != null
          ? Number(updateTier['12pack']) 
          : (existingTier['12pack'] != null 
              ? Number(existingTier['12pack']) 
              : 0),
        '24pack': updateTier['24pack'] != null
          ? Number(updateTier['24pack']) 
          : (existingTier['24pack'] != null 
              ? Number(existingTier['24pack']) 
              : 0)
      };
    });
    updateData.pricing = completePricing;

    // Build $set object with dot notation to explicitly set each pricing field
    // This ensures Mongoose saves all fields including those with value 0
    const setUpdate = { $set: {} };
    // Copy all non-pricing fields to $set
    Object.keys(updateData).forEach(key => {
      if (key !== 'pricing') {
        setUpdate.$set[key] = updateData[key];
      }
    });
    // Explicitly set each pricing field using dot notation
    ['distributor', 'wholesale', 'retail'].forEach(tier => {
      ['6pack', '12pack', '24pack'].forEach(packSize => {
        setUpdate.$set[`pricing.${tier}.${packSize}`] = completePricing[tier][packSize];
      });
    });

    let product = await Product.findByIdAndUpdate(
      id,
      setUpdate,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Re-fetch the product to ensure all fields are populated with fresh data
    // This ensures 6pack fields with value 0 are properly retrieved
    product = await Product.findById(id);

    // Normalize pricing structure to ensure all pack sizes are present
    const productObj = product.toObject ? product.toObject() : product;
    // Initialize pricing structure if it doesn't exist
    if (!productObj.pricing) {
      productObj.pricing = {};
    }
    // Ensure all pricing tiers have all pack sizes
    ['distributor', 'wholesale', 'retail'].forEach(tier => {
      if (!productObj.pricing[tier]) {
        productObj.pricing[tier] = {};
      }
      // Always include all pack sizes, defaulting to 0 if missing
      // Use != null to preserve 0 values (checks for both undefined and null)
      productObj.pricing[tier] = {
        '6pack': productObj.pricing[tier]['6pack'] != null 
          ? Number(productObj.pricing[tier]['6pack']) 
          : 0,
        '12pack': productObj.pricing[tier]['12pack'] != null 
          ? Number(productObj.pricing[tier]['12pack']) 
          : 0,
        '24pack': productObj.pricing[tier]['24pack'] != null 
          ? Number(productObj.pricing[tier]['24pack']) 
          : 0
      };
    });

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product: productObj }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update product',
      error: error.message
    });
  }
};

// Delete product (hard delete)
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);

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

// Get all categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 });

    res.json({
      success: true,
      data: { categories }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

// Create category
const createCategory = async (req, res) => {
  try {
    const categoryData = req.body;

    const category = new Category(categoryData);
    await category.save();

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { category }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
};

// Update category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const category = await Category.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: { category }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    });
  }
};

// Delete category
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getOrders,
  getOrder,
  updateOrderStatus,
  setOrderTracking,
  updateOrderNumber,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
