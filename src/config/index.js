require('dotenv').config();

const config = {
  // Server Configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database Configuration
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/hybe',
  dbName: process.env.DB_NAME || 'hybe',
  
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'fallback_secret_key_change_in_production',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_key_change_in_production',
  jwtAccessExpire: process.env.JWT_ACCESS_EXPIRE || '15m',
  jwtRefreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',
  
  // Email Configuration (Gmail)
  gmailUser: process.env.GMAIL_USER || '',
  gmailAppPassword: process.env.GMAIL_APP_PASSWORD || '',
  emailFromName: process.env.EMAIL_FROM_NAME || 'Cocaine Store',
  
  // Payment Configuration (Square)
  squareApplicationId: process.env.SQUARE_APPLICATION_ID || '',
  squareAccessToken: process.env.SQUARE_ACCESS_TOKEN || '',
  squareEnvironment: process.env.SQUARE_ENVIRONMENT || 'sandbox',
  squareWebhookSignatureKey: process.env.SQUARE_WEBHOOK_SIGNATURE_KEY || '',
  squareLocationId: process.env.SQUARE_LOCATION_ID || '',
  
  // File Upload Configuration
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
  uploadPath: process.env.UPLOAD_PATH || './uploads',
  
  // Redis Configuration (commented out - not needed for this project)
  // redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  
  // CORS Configuration
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
};

module.exports = config;
