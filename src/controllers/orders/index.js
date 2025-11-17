const Order = require('../../models/Order');
const Product = require('../../models/Product');
const { ORDER_STATUS, PAYMENT_STATUS, PAYMENT_METHODS } = require('../../types/order');
const { PRICING_TIERS, USER_ROLES } = require('../../types/user');
const emailService = require('../../services/email/emailService');

// Create order (for both registered and guest users)
const createOrder = async (req, res) => {
  try {
    const orderData = req.body;
    const user = req.user; // Will be undefined for guest users

    // Validate order items
    if (!orderData.items || orderData.items.length === 0) {
      return res.status(400).json({
        success: false, 
        message: 'Order must contain at least one item'
      }); 
    }

    // Calculate pricing and validate products
    let subtotal = 0;
    const validatedItems = [];

    for (const item of orderData.items) {
      const product = await Product.findById(item.product);
      if (!product || !product.isInStock()) {
        return res.status(400).json({
          success: false,
          message: `Product ${item.productName || 'Unknown'} is not available`
        });
      }

      // if (product.stock < item.quantity) {
      //   return res.status(400).json({
      //     success: false,
      //     message: `Insufficient stock for ${product.name}. Available: ${product.stock}`
      //   });
      // }

      // Determine pricing tier and pack size
      const userRole = user?.role || USER_ROLES.GUEST;
      const pricingTier = PRICING_TIERS[userRole] || 'retail';
      const packSize = item.selectedPack || '12pack'; // Default to 12pack if not provided
      const unitPrice = product.getPrice(pricingTier, packSize);
      const totalPrice = unitPrice * item.quantity;

      validatedItems.push({
        product: product._id,
        productName: product.name,
        productSku: product.sku,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        pricingTier
      });

      subtotal += totalPrice;
    }
// console.log("validatedItems: ", validatedItems);
    // Set customer information
    const customerInfo = {
      customerType: user ? 'registered' : 'guest',
      role: user?.role || USER_ROLES.GUEST
    };

    if (user) {
      customerInfo.userId = user._id;
    } else {
      customerInfo.guestInfo = {
        firstName: orderData.customer.firstName,
        lastName: orderData.customer.lastName,
        email: orderData.customer.email,
        phone: orderData.customer.phone
      };
    }
// console.log("customerInfo: ", customerInfo);
    // Calculate totals (no tax)
    const tax = 0;
    const shippingFee = orderData.shippingFee || 0;
    const discount = orderData.discount || 0;
    const total = subtotal + shippingFee - discount;

    // Transform shipping and billing data to match model schema
    const shippingData = {
      method: orderData.shippingMethod || 'standard',
      address: {
        firstName: orderData.shipping.firstName || orderData.customer.firstName,
        lastName: orderData.shipping.lastName || orderData.customer.lastName,
        street: orderData.shipping.address,
        city: orderData.shipping.city,
        state: orderData.shipping.state,
        zipCode: orderData.shipping.zipCode,
        country: orderData.shipping.country || 'US',
        phone: orderData.shipping.phone || orderData.customer.phone
      }
    };

    const billingData = {
      address: {
        firstName: orderData.billing.firstName || orderData.customer.firstName,
        lastName: orderData.billing.lastName || orderData.customer.lastName,
        street: orderData.billing.address,
        city: orderData.billing.city,
        state: orderData.billing.state,
        zipCode: orderData.billing.zipCode,
        country: orderData.billing.country || 'US',
        phone: orderData.billing.phone || orderData.customer.phone
      },
      sameAsShipping: orderData.sameAsShipping || false
    };

    
    // Validate required fields before creating order
    if (!customerInfo.customerType) {
      return res.status(400).json({
        success: false,
        message: 'Customer type is required'
      });
    }
    
    if (!customerInfo.role) {
      return res.status(400).json({
        success: false,
        message: 'Customer role is required'
      });
    }
    
    // Create order
    const order = new Order({
      orderNumber: 'TEMP', // Temporary order number, will be replaced by pre-save middleware
      customer: customerInfo,
      items: validatedItems,
      pricing: {
        subtotal,
        tax,
        shipping: shippingFee,
        discount,
        total
      },
      shipping: shippingData,
      billing: billingData,
      payment: {
        method: PAYMENT_METHODS.CREDIT_CARD,
        status: PAYMENT_STATUS.PENDING
      },
      status: ORDER_STATUS.PROCESSING
    });
// console.log("order: ", order);
    // Handle Square payment if provided
    if (orderData.payment?.squarePaymentId) {
      order.payment.squarePaymentId = orderData.payment.squarePaymentId;
      order.payment.status = PAYMENT_STATUS.COMPLETED;
      order.payment.paidAt = new Date();
      order.payment.squarePaymentStatus = 'COMPLETED';
    }
// console.log("order payment: ", order.payment);
    
    try {
      await order.save();
      // console.log("order created and saved: ", order);
    } catch (saveError) {
      console.error("Order save error details:", saveError);
      console.error("Order validation errors:", saveError.errors);
      console.error("Order data being saved:", JSON.stringify(order, null, 2));
      throw saveError;
    }
    // Update product stock
    for (const item of validatedItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity, totalSold: item.quantity } }
      );
    }

    // Send order confirmation email
    try {
      const customerEmail = await order.getCustomerEmail();
      const customerName = await order.getCustomerName();
      
      if (customerEmail) {
        // Populate order items with product details for email
        await order.populate('items.product', 'name');
        
        // Format order data for email template
        const emailOrderData = {
          orderNumber: order.orderNumber,
          items: order.items.map(item => ({
            product: {
              name: item.product?.name || item.productName || 'Product'
            },
            quantity: item.quantity,
            price: item.totalPrice.toFixed(2) // Total price for this line item
          })),
          totalAmount: order.pricing.total.toFixed(2),
          shippingAddress: {
            street: order.shipping.address.street,
            city: order.shipping.address.city,
            state: order.shipping.address.state,
            zipCode: order.shipping.address.zipCode,
            country: order.shipping.address.country
          }
        };

        const userInfo = {
          name: customerName || 'Customer',
          email: customerEmail
        };

        await emailService.sendOrderConfirmationEmail(
          customerEmail,
          emailOrderData,
          userInfo
        );
        console.log('✅ Order confirmation email sent to:', customerEmail);
      }
    } catch (emailError) {
      console.error('❌ Failed to send order confirmation email:', emailError);
      // Don't fail the request if email fails - order is already created
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: { order }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create order',
      error: error.message
    });
    console.log("create order error: ", error.message);
  }
};

// Get orders for authenticated user
const getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const user = req.user;

    const filter = { 'customer.userId': user._id };
    if (status) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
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
    const user = req.user;

    const order = await Order.findOne({
      _id: id,
      'customer.userId': user._id
    }).populate('items.product', 'name images description');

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

// Get order by order number (for guest users)
const getOrderByNumber = async (req, res) => {
  try {
    const { orderNumber } = req.params;

    const order = await Order.findOne({ orderNumber })
      .populate('items.product', 'name images description price')
      .populate('customer.userId', 'firstName lastName email');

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
      message: 'Failed to fetch order by order number',
      error: error.message
    });
    console.log("get order by order number error: ", error.message);
  }
};

// Update order status (Admin only)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    if (!Object.values(ORDER_STATUS).includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { 
        status,
        $push: {
          statusHistory: {
            status,
            note: note || `Status changed to ${status}`
          }
        }
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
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

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const order = await Order.findOne({
      _id: id,
      'customer.userId': user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (!order.canBeCancelled()) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    // Restore product stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: item.quantity, totalSold: -item.quantity } }
      );
    }

    // Update order status to cancelled
    order.status = ORDER_STATUS.CANCELLED;
    order.statusHistory.push({
      status: ORDER_STATUS.CANCELLED,
      note: 'Cancellation requested by customer'
    });

    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel order',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder,
  getOrderByNumber
};
