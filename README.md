# Cocaine E-commerce Backend

A comprehensive Node.js backend API for an e-commerce platform with support for multiple user types, admin approval system, and guest checkout.

## Features

- **User Registration & Approval System**: New users require admin approval for customized pricing access
- **Email Verification**: Complete email verification workflow with secure tokens
- **Password Reset**: Secure password reset with email integration
- **Role-Based Access Control**: Admin, Distributor, Wholesaler, Customer, and Guest roles
- **Pricing Access Control**: Customized pricing only for approved users
- **Guest Checkout**: One-time users can place orders without registration
- **Dynamic Pricing**: Different pricing tiers based on user role and approval status
- **Product Management**: Categories, products with multiple pricing tiers
- **Order Management**: Complete order lifecycle with status tracking
- **Admin Dashboard**: User approval management and system administration
- **Security**: Rate limiting, CORS, helmet, input validation, secure token generation

## User Roles & Approval System

1. **Admin**: Full system access with retail pricing
   - Can approve/reject user registrations
   - Access to all admin endpoints
   - Manage users, products, orders, categories

2. **Distributor**: Business users with lowest pricing tier
   - Requires admin approval for pricing access
   - Must provide business license and tax ID
   - Access to distributor pricing when approved

3. **Wholesaler**: Business users with wholesale pricing
   - Requires admin approval for pricing access
   - Must provide business license and tax ID
   - Access to wholesale pricing when approved

4. **Customer**: Regular users with retail pricing
   - Requires admin approval for pricing access
   - Standard retail pricing when approved
   - Can place orders and manage profile

5. **Guest**: One-time purchasers (no account required)
   - No approval required
   - Retail pricing only
   - Limited to checkout functionality

## Registration & Approval Flow

1. **User Registration**: User signs up with required information
2. **Email Verification**: User receives verification email
3. **Pending Status**: Account created with `registrationStatus: 'pending'`
4. **Admin Review**: Admin reviews registration details
5. **Approval/Rejection**: Admin approves or rejects with reason
6. **Pricing Access**: Only approved users can access customized pricing

## Pricing Tiers

- **Distributor**: Lowest prices (B2B) - Requires approval
- **Wholesale**: Medium prices (B2B) - Requires approval  
- **Retail**: Standard prices (B2C) - Available to all approved users

## Project Structure

```
BE_cocaine/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── index.js             # Configuration settings
│   ├── controllers/
│   │   ├── auth/                # Authentication controllers
│   │   ├── products/            # Product management
│   │   ├── orders/              # Order management
│   │   ├── users/               # User profile management
│   │   └── admin/               # Admin panel controllers
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   ├── errorHandler.js      # Error handling
│   │   └── notFound.js          # 404 handler
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── Product.js           # Product model
│   │   ├── Category.js          # Category model
│   │   └── Order.js             # Order model
│   ├── routes/
│   │   ├── auth/                # Authentication routes
│   │   ├── products/            # Product routes
│   │   ├── orders/              # Order routes
│   │   ├── users/               # User routes
│   │   └── admin/               # Admin routes
│   ├── services/                # Business logic services
│   ├── types/                   # Type definitions and enums
│   ├── utils/                   # Utility functions
│   └── app.js                   # Express app configuration
├── uploads/                     # File uploads directory
├── logs/                        # Application logs
├── server.js                    # Server entry point
├── package.json
└── env.example                  # Environment variables template
```

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "customer",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully. Please check your email for verification. Your account is pending admin approval for customized pricing access.",
  "data": {
    "user": {
      "id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "customer",
      "registrationStatus": "pending",
      "canAccessCustomizedPricing": false
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token",
    "requiresApproval": true
  }
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "customer",
      "registrationStatus": "approved",
      "canAccessCustomizedPricing": true
    },
    "token": "jwt_token",
    "refreshToken": "refresh_token"
  }
}
```

#### Forgot Password
```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "email": "john@example.com"
}
```

#### Reset Password
```http
POST /api/auth/reset-password
Content-Type: application/json

{
  "token": "reset_token",
  "password": "new_password123"
}
```

#### Verify Email
```http
GET /api/auth/verify-email/:token
```

#### Refresh Token
```http
POST /api/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "refresh_token"
}
```

### Admin Approval Endpoints

#### Get Pending Registrations
```http
GET /api/admin/approvals/pending?page=1&limit=10&role=customer&search=john
Authorization: Bearer admin_token
```

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "user_id",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com",
        "role": "customer",
        "registrationStatus": "pending",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "current": 1,
      "pages": 1,
      "total": 1
    }
  }
}
```

#### Approve User
```http
POST /api/admin/approvals/approve/:userId
Authorization: Bearer admin_token
```

**Response:**
```json
{
  "success": true,
  "message": "User registration approved successfully",
  "data": {
    "user": {
      "id": "user_id",
      "registrationStatus": "approved",
      "approvedAt": "2024-01-01T00:00:00.000Z",
      "canAccessCustomizedPricing": true
    }
  }
}
```

#### Reject User
```http
POST /api/admin/approvals/reject/:userId
Authorization: Bearer admin_token
Content-Type: application/json

{
  "rejectionReason": "Incomplete business information"
}
```

#### Get Approval Statistics
```http
GET /api/admin/approvals/stats
Authorization: Bearer admin_token
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "pending": 5,
      "approved": 25,
      "rejected": 2
    }
  }
}
```

### Product Endpoints

#### Get Products (with Pricing Access Control)
```http
GET /api/products
Authorization: Bearer user_token (optional)
```

**Response (Approved User):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "product_id",
        "name": "Product Name",
        "pricing": {
          "retail": 100,
          "wholesale": 80,
          "distributor": 60,
          "currentTier": "retail"
        }
      }
    ],
    "pricingAccess": {
      "hasAccess": true,
      "status": "approved"
    }
  }
}
```

**Response (Pending User):**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "product_id",
        "name": "Product Name",
        "pricing": {
          "retail": 100,
          "message": "Customized pricing requires admin approval",
          "requiresApproval": true,
          "registrationStatus": "pending"
        }
      }
    ],
    "pricingAccess": {
      "hasAccess": false,
      "status": "pending"
    }
  }
}
```

### Order Endpoints

#### Create Order (with Pricing Validation)
```http
POST /api/orders
Authorization: Bearer user_token
Content-Type: application/json

{
  "items": [
    {
      "productId": "product_id",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "US"
  }
}
```

**Response (Approved User):**
```json
{
  "success": true,
  "message": "Order created successfully with customized pricing",
  "data": {
    "order": {
      "id": "order_id",
      "orderNumber": "ORD-123456",
      "total": 160,
      "pricingTier": "wholesale"
    }
  }
}
```

**Response (Pending User):**
```json
{
  "success": false,
  "message": "Order creation with customized pricing requires admin approval",
  "requiresApproval": true,
  "registrationStatus": "pending"
}
```

### User Profile Endpoints

#### Get User Profile
```http
GET /api/users/profile
Authorization: Bearer user_token
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "customer",
      "registrationStatus": "approved",
      "canAccessCustomizedPricing": true,
      "isEmailVerified": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

### Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

**Common Error Codes:**
- `NO_TOKEN` - No authentication token provided
- `INVALID_TOKEN` - Invalid or malformed token
- `TOKEN_EXPIRED` - Token has expired
- `USER_NOT_FOUND` - User not found
- `ACCOUNT_DEACTIVATED` - Account is deactivated
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions
- `REQUIRES_APPROVAL` - Action requires admin approval

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp env.example .env
```

3. Update `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/cocaine_ecommerce
JWT_SECRET=your_super_secret_jwt_key_here
# ... other environment variables
```

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## Environment Variables

Create a `.env` file based on `env.example`:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/cocaine_ecommerce
DB_NAME=cocaine_ecommerce

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret_key_here
JWT_REFRESH_EXPIRE=30d

# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_FROM=noreply@cocaine-ecommerce.com

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Payment Configuration (Stripe)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Redis (Optional)
REDIS_URL=redis://localhost:6379

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Database Models

### User Model
- Supports 3 user types: distributor, wholesaler, registeredUser
- Business information for B2B users
- Address and contact information
- Account status and verification

### Product Model
- Multiple pricing tiers (distributor, wholesale, retail)
- Category association
- Inventory management
- Image support
- SEO fields

### Order Model
- Supports both registered and guest users
- Itemized order details
- Pricing calculation based on user type
- Status tracking and history
- Shipping and billing information

### Category Model
- Hierarchical category structure
- SEO optimization
- Image and icon support

## Security Features

- JWT authentication with refresh tokens
- Password hashing with bcrypt
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention (MongoDB)

## Development

The backend is built with:
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - API protection

## Quick Start

### 1. Clone and Setup
```bash
git clone <repository-url>
cd BE_cocaine
npm install
cp env.example .env
```

### 2. Configure Environment
Edit `.env` file with your settings:
```env
MONGODB_URI=mongodb://localhost:27017/cocaine_ecommerce
JWT_SECRET=your_super_secret_jwt_key_here
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### 3. Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

### 4. Test the API
```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123","phone":"+1234567890","role":"customer","address":{"street":"123 Main St","city":"New York","state":"NY","zipCode":"10001","country":"US"}}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## Next Steps

1. **Database Setup**: Ensure MongoDB is running
2. **Email Configuration**: Set up Gmail app password for email functionality
3. **Admin Account**: Create an admin user for testing approvals
4. **Frontend Integration**: Connect with React frontend
5. **Production Deployment**: Deploy to your preferred hosting platform
6. **Monitoring**: Set up logging and monitoring for production use

## API Testing

### Testing the Complete Authentication Flow

#### 1. Test User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "+1234567890",
    "role": "customer",
    "address": {
      "street": "123 Main St",
      "city": "New York",
      "state": "NY",
      "zipCode": "10001",
      "country": "US"
    }
  }'
```

#### 2. Test User Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### 3. Test Admin Approval (Admin Token Required)
```bash
# Get pending registrations
curl -X GET http://localhost:5000/api/admin/approvals/pending \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Approve user
curl -X POST http://localhost:5000/api/admin/approvals/approve/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN"

# Reject user
curl -X POST http://localhost:5000/api/admin/approvals/reject/USER_ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"rejectionReason": "Incomplete information"}'
```

#### 4. Test Pricing Access Control
```bash
# Get products (should show different pricing based on approval status)
curl -X GET http://localhost:5000/api/products \
  -H "Authorization: Bearer USER_TOKEN"
```

#### 5. Test Password Reset Flow
```bash
# Request password reset
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com"}'

# Reset password (use token from email)
curl -X POST http://localhost:5000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "RESET_TOKEN_FROM_EMAIL",
    "password": "new_password123"
  }'
```

### Testing with Postman

1. **Import Collection**: Create a Postman collection with all endpoints
2. **Environment Variables**: Set up environment variables for:
   - `base_url`: `http://localhost:5000/api`
   - `user_token`: JWT token from login
   - `admin_token`: Admin JWT token
   - `user_id`: User ID for testing

3. **Test Sequence**:
   - Register a new user
   - Login with user credentials
   - Check user profile (should show pending status)
   - Login as admin
   - Approve the user
   - Login as user again
   - Check products (should show full pricing)
   - Create an order

### Testing Different User Roles

#### Customer Registration
```json
{
  "firstName": "Jane",
  "lastName": "Customer",
  "email": "jane@example.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "customer",
  "address": {
    "street": "456 Customer St",
    "city": "Los Angeles",
    "state": "CA",
    "zipCode": "90210",
    "country": "US"
  }
}
```

#### Distributor Registration
```json
{
  "firstName": "Bob",
  "lastName": "Distributor",
  "email": "bob@distributor.com",
  "password": "password123",
  "phone": "+1234567890",
  "role": "distributor",
  "businessName": "Bob's Distribution Co",
  "businessLicense": "LIC123456",
  "taxId": "TAX123456",
  "address": {
    "street": "789 Business Ave",
    "city": "Chicago",
    "state": "IL",
    "zipCode": "60601",
    "country": "US"
  }
}
```

### Expected Behavior

1. **New User Registration**:
   - User can register and login
   - `registrationStatus` is "pending"
   - `canAccessCustomizedPricing` is false
   - Only retail pricing is visible

2. **After Admin Approval**:
   - `registrationStatus` becomes "approved"
   - `canAccessCustomizedPricing` becomes true
   - Full pricing tiers are visible
   - User can create orders with customized pricing

3. **After Admin Rejection**:
   - `registrationStatus` becomes "rejected"
   - `canAccessCustomizedPricing` remains false
   - Only retail pricing is visible
   - User receives rejection email with reason

### Error Testing

Test various error scenarios:
- Invalid email format
- Weak passwords
- Missing required fields
- Duplicate email registration
- Invalid JWT tokens
- Expired tokens
- Insufficient permissions
- Non-existent users

### Performance Testing

- Test rate limiting (should be limited to 100 requests per 15 minutes)
- Test concurrent user registrations
- Test large product listings with pricing
- Test admin approval with many pending users
