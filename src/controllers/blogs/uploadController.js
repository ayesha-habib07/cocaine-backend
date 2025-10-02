const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { asyncHandler } = require('../../utils/asyncHandler');
const { AppError } = require('../../utils/AppError');

// Configure multer for blog image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../../uploads/images/blogs');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const filename = `blog-${uniqueSuffix}${path.extname(file.originalname)}`;
    cb(null, filename);
  }
});

// File filter for image types
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPEG, PNG, and WebP images are allowed', 400), false);
  }
};

// Configure multer
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware for single image upload
const uploadSingle = upload.single('featuredImage');

// @desc    Upload blog featured image
// @route   POST /api/blogs/upload-image
// @access  Private/Admin
const uploadBlogImage = asyncHandler(async (req, res) => {
  uploadSingle(req, res, async (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 5MB.'
          });
        }
      }
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    try {
      const originalPath = req.file.path;
      const filename = path.parse(req.file.filename).name;
      const uploadDir = path.dirname(originalPath);

      // Generate different sizes
      const sizes = [
        { name: 'thumbnail', width: 300, height: 200 },
        { name: 'medium', width: 600, height: 400 },
        { name: 'large', width: 1200, height: 800 }
      ];

      const imageUrls = {};

      // Process original image
      imageUrls.original = `/uploads/images/blogs/${req.file.filename}`;

      // Generate different sizes
      for (const size of sizes) {
        const resizedFilename = `${filename}-${size.name}${path.extname(req.file.filename)}`;
        const resizedPath = path.join(uploadDir, resizedFilename);
        
        await sharp(originalPath)
          .resize(size.width, size.height, {
            fit: 'cover',
            position: 'center'
          })
          .jpeg({ quality: 90 })
          .toFile(resizedPath);
        
        imageUrls[size.name] = `/uploads/images/blogs/${resizedFilename}`;
      }

      res.json({
        success: true,
        data: {
          original: imageUrls.original,
          thumbnail: imageUrls.thumbnail,
          medium: imageUrls.medium,
          large: imageUrls.large,
          filename: req.file.filename,
          size: req.file.size,
          mimetype: req.file.mimetype
        }
      });

    } catch (error) {
      // Clean up uploaded file if processing fails
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      console.error('Image processing error:', error);
      res.status(500).json({
        success: false,
        message: 'Error processing image'
      });
    }
  });
});

// @desc    Delete blog image
// @route   DELETE /api/blogs/delete-image
// @access  Private/Admin
const deleteBlogImage = asyncHandler(async (req, res) => {
  const { filename } = req.body;

  if (!filename) {
    return res.status(400).json({
      success: false,
      message: 'Filename is required'
    });
  }

  try {
    const uploadDir = path.join(__dirname, '../../../uploads/images/blogs');
    const filePath = path.join(uploadDir, filename);

    // Check if file exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      
      // Also delete resized versions
      const fileExt = path.extname(filename);
      const baseName = path.parse(filename).name;
      
      const sizes = ['thumbnail', 'medium', 'large'];
      sizes.forEach(size => {
        const resizedPath = path.join(uploadDir, `${baseName}-${size}${fileExt}`);
        if (fs.existsSync(resizedPath)) {
          fs.unlinkSync(resizedPath);
        }
      });

      res.json({
        success: true,
        message: 'Image deleted successfully'
      });
    } else {
      res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting image'
    });
  }
});

module.exports = {
  uploadBlogImage,
  deleteBlogImage
};
