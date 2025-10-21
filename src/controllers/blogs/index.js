const Blog = require('../../models/Blog');
const { asyncHandler } = require('../../utils/asyncHandler');
const { AppError } = require('../../utils/AppError');

// @desc    Get all published blogs (public)
// @route   GET /api/blogs
// @access  Public
const getBlogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    category,
    tag,
    search,
    sort = '-publishedAt'
  } = req.query;

  // Build query
  const query = { status: 'published' };

  if (category) {
    query.category = new RegExp(category, 'i');
  }

  if (tag) {
    query.tags = { $in: [new RegExp(tag, 'i')] };
  }

  if (search) {
    query.$or = [
      { title: new RegExp(search, 'i') },
      { excerpt: new RegExp(search, 'i') },
      { content: new RegExp(search, 'i') }
    ];
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const blogs = await Blog.find(query)
    .populate('author', 'firstName lastName email')
    .select('-content') // Exclude full content for list view
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  const total = await Blog.countDocuments(query);

  res.json({
    success: true,
    data: blogs,
    pagination: {
      current: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      total,
      limit: parseInt(limit)
    }
  });
});

// @desc    Get single blog by slug (public)
// @route   GET /api/blogs/:slug
// @access  Public
const getBlogBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const blog = await Blog.findOne({ 
    slug, 
    status: 'published' 
  }).populate('author', 'firstName lastName email');

  if (!blog) {
    throw new AppError('Blog post not found', 404);
  }

  // Increment view count
  await blog.incrementViewCount();

  res.json({
    success: true,
    data: blog
  });
});

// @desc    Get blog categories (public)
// @route   GET /api/blogs/categories
// @access  Public
const getBlogCategories = asyncHandler(async (req, res) => {
  const categories = await Blog.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  res.json({
    success: true,
    data: categories.map(cat => cat._id) // Return just the category names
  });
});

// @desc    Get blog tags (public)
// @route   GET /api/blogs/tags
// @access  Public
const getBlogTags = asyncHandler(async (req, res) => {
  const tags = await Blog.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  res.json({
    success: true,
    data: tags.map(tag => tag._id) // Return just the tag names
  });
});

module.exports = {
  getBlogs,
  getBlogBySlug,
  getBlogCategories,
  getBlogTags
};

