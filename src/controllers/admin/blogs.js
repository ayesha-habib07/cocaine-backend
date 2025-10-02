const Blog = require('../../models/Blog');
const { asyncHandler } = require('../../utils/asyncHandler');
const { AppError } = require('../../utils/AppError');

// @desc    Get all blogs (admin)
// @route   GET /api/admin/blogs
// @access  Private/Admin
const getBlogs = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 10,
    status,
    category,
    search,
    sort = '-createdAt'
  } = req.query;

  // Build query
  const query = {};

  if (status) {
    query.status = status;
  }

  if (category) {
    query.category = new RegExp(category, 'i');
  }

  if (search) {
    query.$or = [
      { title: new RegExp(search, 'i') },
      { excerpt: new RegExp(search, 'i') }
    ];
  }

  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  // Execute query
  const blogs = await Blog.find(query)
    .populate('author', 'firstName lastName email')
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

// @desc    Get single blog by ID (admin)
// @route   GET /api/admin/blogs/:id
// @access  Private/Admin
const getBlogById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const blog = await Blog.findById(id).populate('author', 'firstName lastName email');

  if (!blog) {
    throw new AppError('Blog post not found', 404);
  }

  res.json({
    success: true,
    data: blog
  });
});

// @desc    Create new blog (admin)
// @route   POST /api/admin/blogs
// @access  Private/Admin
const createBlog = asyncHandler(async (req, res) => {
  const {
    title,
    content,
    excerpt,
    featuredImage,
    tags = [],
    category = 'General',
    metaTitle,
    metaDescription,
    status = 'draft'
  } = req.body;

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');

  // Check if slug already exists
  const existingBlog = await Blog.findOne({ slug });
  if (existingBlog) {
    throw new AppError('A blog post with this title already exists', 400);
  }

  const blogData = {
    title,
    slug,
    content,
    excerpt,
    featuredImage,
    author: req.user.id,
    tags,
    category,
    metaTitle: metaTitle || title,
    metaDescription: metaDescription || excerpt,
    status
  };

  // Set publishedAt if status is published
  if (status === 'published') {
    blogData.publishedAt = new Date();
  }

  const blog = await Blog.create(blogData);

  res.status(201).json({
    success: true,
    data: blog
  });
});

// @desc    Update blog (admin)
// @route   PUT /api/admin/blogs/:id
// @access  Private/Admin
const updateBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title,
    content,
    excerpt,
    featuredImage,
    tags,
    category,
    metaTitle,
    metaDescription,
    status
  } = req.body;

  const blog = await Blog.findById(id);

  if (!blog) {
    throw new AppError('Blog post not found', 404);
  }

  // Generate new slug if title changed
  if (title && title !== blog.title) {
    const newSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');

    // Check if new slug already exists
    const existingBlog = await Blog.findOne({ slug: newSlug, _id: { $ne: id } });
    if (existingBlog) {
      throw new AppError('A blog post with this title already exists', 400);
    }

    blog.slug = newSlug;
  }

  // Update fields
  if (title) blog.title = title;
  if (content) blog.content = content;
  if (excerpt) blog.excerpt = excerpt;
  if (featuredImage) blog.featuredImage = featuredImage;
  if (tags) blog.tags = tags;
  if (category) blog.category = category;
  if (metaTitle) blog.metaTitle = metaTitle;
  if (metaDescription) blog.metaDescription = metaDescription;

  // Handle status change
  if (status && status !== blog.status) {
    blog.status = status;
    
    // Set publishedAt if changing to published
    if (status === 'published' && !blog.publishedAt) {
      blog.publishedAt = new Date();
    }
  }

  await blog.save();

  res.json({
    success: true,
    data: blog
  });
});

// @desc    Delete blog (admin)
// @route   DELETE /api/admin/blogs/:id
// @access  Private/Admin
const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const blog = await Blog.findById(id);

  if (!blog) {
    throw new AppError('Blog post not found', 404);
  }

  await Blog.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Blog post deleted successfully'
  });
});

// @desc    Get blog statistics (admin)
// @route   GET /api/admin/blogs/stats
// @access  Private/Admin
const getBlogStats = asyncHandler(async (req, res) => {
  const stats = await Blog.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalViews: { $sum: '$viewCount' },
        totalLikes: { $sum: '$likeCount' }
      }
    }
  ]);

  const totalBlogs = await Blog.countDocuments();
  const totalViews = await Blog.aggregate([
    { $group: { _id: null, total: { $sum: '$viewCount' } } }
  ]);

  res.json({
    success: true,
    data: {
      totalBlogs,
      totalViews: totalViews[0]?.total || 0,
      byStatus: stats
    }
  });
});

module.exports = {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogStats
};

