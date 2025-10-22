const express = require('express');
const router = express.Router();

// Import admin controllers
const {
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
} = require('../../controllers/admin');

// Import auth middleware
const { authenticate, authorize } = require('../../middleware/auth');

// Import user approval routes
const userApprovalRoutes = require('./userApproval');

// Import blog controllers
const {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogStats
} = require('../../controllers/admin/blogs');

// All routes require admin authentication
router.use(authenticate);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users', getUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Order management
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);
router.put('/orders/:id/status', updateOrderStatus);
router.put('/orders/:id/tracking', setOrderTracking);
router.put('/orders/:id/order-number', updateOrderNumber);

// Product management
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Category management
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// User approval management
router.use('/approvals', userApprovalRoutes);

// Blog management
router.get('/blogs', getBlogs);
router.get('/blogs/stats', getBlogStats);
router.get('/blogs/:id', getBlogById);
router.post('/blogs', createBlog);
router.put('/blogs/:id', updateBlog);
router.delete('/blogs/:id', deleteBlog);

module.exports = router;
