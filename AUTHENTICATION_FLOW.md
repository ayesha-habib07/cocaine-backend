# Authentication Flow Documentation

## Overview
This document describes the complete authentication flow implemented for the cocaine e-commerce platform, including user registration, approval system, and role-based access control.

## Features Implemented

### 1. User Registration Flow
- **Endpoint**: `POST /api/auth/register`
- **Validation**: Comprehensive input validation for all fields
- **Email Verification**: Automatic email verification token generation
- **Approval System**: All new registrations require admin approval for customized pricing access
- **Email Notifications**: Welcome email sent upon successful registration

#### Registration Process:
1. User submits registration form with required information
2. System validates all input fields
3. User account is created with `registrationStatus: 'pending'`
4. Email verification token is generated and stored
5. Welcome email is sent to user
6. User can login but cannot access customized pricing until approved

### 2. Email Verification
- **Endpoint**: `GET /api/auth/verify-email/:token`
- **Security**: Uses crypto.randomBytes for secure token generation
- **Expiration**: Tokens expire after 24 hours
- **Resend**: Users can request new verification emails

### 3. Password Reset Flow
- **Forgot Password**: `POST /api/auth/forgot-password`
- **Reset Password**: `POST /api/auth/reset-password`
- **Security**: Uses crypto.randomBytes for secure token generation
- **Expiration**: Reset tokens expire after 10 minutes
- **Email Integration**: Password reset emails sent automatically

### 4. User Approval System
- **Admin Endpoints**: `/api/admin/approvals/*`
- **Approval Process**: Admins can approve or reject user registrations
- **Email Notifications**: Users receive emails about approval/rejection status
- **Pricing Access**: Only approved users can access customized pricing

#### Admin Approval Endpoints:
- `GET /api/admin/approvals/pending` - Get pending registrations
- `GET /api/admin/approvals/stats` - Get approval statistics
- `GET /api/admin/approvals/user/:userId` - Get user details
- `POST /api/admin/approvals/approve/:userId` - Approve user
- `POST /api/admin/approvals/reject/:userId` - Reject user

### 5. Role-Based Access Control
- **User Roles**: admin, distributor, wholesaler, customer, guest
- **Pricing Tiers**: Different pricing based on user role and approval status
- **Middleware**: Comprehensive authentication and authorization middleware

## User Model Enhancements

### New Fields Added:
```javascript
{
  // Registration Approval Status
  registrationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedAt: Date,
  approvedBy: ObjectId,
  rejectionReason: String,
  rejectedAt: Date,
  rejectedBy: ObjectId
}
```

### New Methods:
- `canAccessCustomizedPricing()` - Checks if user can access customized pricing
- `generateEmailVerificationToken()` - Generates secure verification token
- `generatePasswordResetToken()` - Generates secure reset token

## Middleware

### Authentication Middleware (`auth.js`)
- `authenticate` - Verifies JWT tokens
- `authorize` - Checks user roles
- `checkRole` - Alternative role checking
- `optionalAuth` - Optional authentication

### Pricing Access Middleware (`pricingAccess.js`)
- `requirePricingAccess` - Requires approved status for pricing access
- `checkPricingAccess` - Checks pricing access and adds info to request

## API Endpoints

### Public Endpoints (No Authentication Required)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/verify-email/:token` - Verify email
- `POST /api/auth/resend-verification` - Resend verification email
- `POST /api/auth/refresh-token` - Refresh access token

### Protected Endpoints (Authentication Required)
- `POST /api/auth/logout` - User logout

### Admin Endpoints (Admin Role Required)
- `GET /api/admin/approvals/pending` - Get pending registrations
- `GET /api/admin/approvals/stats` - Get approval statistics
- `GET /api/admin/approvals/user/:userId` - Get user details
- `POST /api/admin/approvals/approve/:userId` - Approve user
- `POST /api/admin/approvals/reject/:userId` - Reject user

## Usage Examples

### 1. User Registration
```javascript
// Frontend registration request
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    password: 'password123',
    phone: '+1234567890',
    role: 'customer',
    address: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'US'
    }
  })
});

// Response includes approval status
const data = await response.json();
console.log(data.requiresApproval); // true
```

### 2. Admin Approval
```javascript
// Admin approves user
const response = await fetch('/api/admin/approvals/approve/userId123', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer admin-token',
    'Content-Type': 'application/json'
  }
});
```

### 3. Pricing Access Control
```javascript
// Check if user can access customized pricing
if (user.canAccessCustomizedPricing()) {
  // Show all pricing tiers
  showPricingTiers(product.retailPrice, product.wholesalePrice, product.distributorPrice);
} else {
  // Show only retail pricing with approval message
  showRetailPricing(product.retailPrice, 'Customized pricing requires admin approval');
}
```

## Security Features

1. **Secure Token Generation**: Uses crypto.randomBytes for all tokens
2. **Token Hashing**: All tokens are hashed before storage
3. **Token Expiration**: All tokens have appropriate expiration times
4. **Input Validation**: Comprehensive validation for all inputs
5. **Role-Based Access**: Strict role-based access control
6. **Email Verification**: Required email verification for all accounts
7. **Admin Approval**: Required admin approval for pricing access

## Error Handling

All endpoints return consistent error responses:
```javascript
{
  success: false,
  message: 'Error description',
  code: 'ERROR_CODE',
  errors: ['Validation errors array']
}
```

## Email Templates

The system includes email templates for:
- Welcome emails
- Email verification
- Password reset
- Registration approval
- Registration rejection

## Configuration

Environment variables required:
```env
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
EMAIL_SERVICE=gmail
EMAIL_USER=your_email
EMAIL_PASS=your_password
FRONTEND_URL=http://localhost:3000
```

## Testing the Flow

1. **Register a new user** - User gets pending status
2. **Login with user credentials** - User can login but limited access
3. **Admin approves user** - User gets full access
4. **Test pricing access** - Only approved users see customized pricing
5. **Test role-based access** - Different roles have different permissions

This authentication system provides a secure, scalable foundation for the e-commerce platform with proper approval workflows and role-based access control.
