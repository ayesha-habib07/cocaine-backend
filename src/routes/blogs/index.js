const express = require('express');
const router = express.Router();

// Import blog controllers
const {
  getBlogs,
  getBlogBySlug,
  getBlogCategories,
  getBlogTags
} = require('../../controllers/blogs');

// Import upload controllers
const {
  uploadBlogImage,
  deleteBlogImage
} = require('../../controllers/blogs/uploadController');

// Import auth middleware
const { authenticate, authorize } = require('../../middleware/auth');

// Public routes
router.get('/', getBlogs);
router.get('/categories', getBlogCategories);
router.get('/tags', getBlogTags);
router.get('/:slug', getBlogBySlug);

// Protected routes (admin only)
router.post('/upload-image', authenticate, authorize('admin'), uploadBlogImage);
router.delete('/delete-image', authenticate, authorize('admin'), deleteBlogImage);

module.exports = router;

