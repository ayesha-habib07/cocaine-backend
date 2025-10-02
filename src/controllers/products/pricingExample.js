const Product = require('../../models/Product');
const { checkPricingAccess, requirePricingAccess } = require('../../middleware/pricingAccess');

// Example: Get products with pricing based on user approval status
const getProductsWithPricing = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .populate('category', 'name')
      .select('-__v');

    // Add pricing information based on user's approval status
    const productsWithPricing = products.map(product => {
      const productObj = product.toObject();
      
      if (req.hasPricingAccess) {
        // User has approved access - show all pricing tiers
        productObj.pricing = {
          retail: product.retailPrice,
          wholesale: product.wholesalePrice,
          distributor: product.distributorPrice,
          currentTier: req.userRole === 'distributor' ? 'distributor' : 
                      req.userRole === 'wholesaler' ? 'wholesale' : 'retail'
        };
      } else {
        // User doesn't have approved access - only show retail pricing
        productObj.pricing = {
          retail: product.retailPrice,
          message: 'Customized pricing requires admin approval',
          requiresApproval: true,
          registrationStatus: req.registrationStatus
        };
      }
      
      return productObj;
    });

    res.json({
      success: true,
      data: {
        products: productsWithPricing,
        pricingAccess: {
          hasAccess: req.hasPricingAccess,
          status: req.registrationStatus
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

// Example: Get product details with pricing
const getProductWithPricing = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId)
      .populate('category', 'name')
      .select('-__v');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const productObj = product.toObject();
    
    if (req.hasPricingAccess) {
      // User has approved access - show all pricing tiers
      productObj.pricing = {
        retail: product.retailPrice,
        wholesale: product.wholesalePrice,
        distributor: product.distributorPrice,
        currentTier: req.userRole === 'distributor' ? 'distributor' : 
                    req.userRole === 'wholesaler' ? 'wholesale' : 'retail'
      };
    } else {
      // User doesn't have approved access - only show retail pricing
      productObj.pricing = {
        retail: product.retailPrice,
        message: 'Customized pricing requires admin approval',
        requiresApproval: true,
        registrationStatus: req.registrationStatus
      };
    }

    res.json({
      success: true,
      data: {
        product: productObj,
        pricingAccess: {
          hasAccess: req.hasPricingAccess,
          status: req.registrationStatus
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product',
      error: error.message
    });
  }
};

// Example: Create order with pricing validation
const createOrderWithPricing = async (req, res) => {
  try {
    const { items, shippingAddress } = req.body;
    
    if (!req.hasPricingAccess) {
      return res.status(403).json({
        success: false,
        message: 'Order creation with customized pricing requires admin approval',
        requiresApproval: true,
        registrationStatus: req.registrationStatus
      });
    }

    // Process order with pricing access
    // ... order creation logic here
    
    res.json({
      success: true,
      message: 'Order created successfully with customized pricing'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
  }
};

module.exports = {
  getProductsWithPricing,
  getProductWithPricing,
  createOrderWithPricing
};
