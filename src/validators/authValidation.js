const validator = require('validator');
const { USER_ROLES } = require('../types/user');

// Validation helper functions
const isValidEmail = (email) => {
  return validator.isEmail(email) && validator.isLength(email, { max: 100 });
};

const isValidPassword = (password) => {
  return validator.isLength(password, { min: 6, max: 128 });
};

const isValidName = (name) => {
  return validator.isLength(name, { min: 1, max: 50 }) && 
         validator.matches(name, /^[a-zA-Z\s'-]+$/);
};

const isValidPhone = (phone) => {
  return validator.isMobilePhone(phone, 'any', { strictMode: false });
};

const isValidRole = (role) => {
  return Object.values(USER_ROLES).includes(role);
};

// Signup validation
const validateSignup = (req, res, next) => {
  const errors = [];
  const { firstName, lastName, email, password, phone, role, businessName, businessLicense, taxId, address } = req.body;

  // Required fields validation
  if (!firstName) errors.push('First name is required');
  else if (!isValidName(firstName)) errors.push('First name must be 1-50 characters and contain only letters, spaces, hyphens, and apostrophes');

  if (!lastName) errors.push('Last name is required');
  else if (!isValidName(lastName)) errors.push('Last name must be 1-50 characters and contain only letters, spaces, hyphens, and apostrophes');

  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (!password) errors.push('Password is required');
  else if (!isValidPassword(password)) errors.push('Password must be 6-128 characters long');

  if (!phone) errors.push('Phone number is required');
  else if (!isValidPhone(phone)) errors.push('Please provide a valid phone number');

  // Role validation
  if (role && !isValidRole(role)) {
    errors.push('Invalid user role');
  }

  // Business information validation for distributors and wholesalers
  if (role && [USER_ROLES.DISTRIBUTOR, USER_ROLES.WHOLESALER].includes(role)) {
    if (!businessName) errors.push('Business name is required for distributors and wholesalers');
    else if (!validator.isLength(businessName, { min: 1, max: 100 })) {
      errors.push('Business name must be 1-100 characters long');
    }

    if (!businessLicense) errors.push('Business license is required for distributors and wholesalers');
    else if (!validator.isLength(businessLicense, { min: 1, max: 50 })) {
      errors.push('Business license must be 1-50 characters long');
    }

    if (!taxId) errors.push('Tax ID is required for distributors and wholesalers');
    else if (!validator.isLength(taxId, { min: 1, max: 50 })) {
      errors.push('Tax ID must be 1-50 characters long');
    }
  }

  // Address validation
  if (!address) {
    errors.push('Address is required');
  } else {
    const { street, city, state, zipCode, country } = address;
    
    if (!street) errors.push('Street address is required');
    else if (!validator.isLength(street, { min: 1, max: 100 })) {
      errors.push('Street address must be 1-100 characters long');
    }

    if (!city) errors.push('City is required');
    else if (!validator.isLength(city, { min: 1, max: 50 })) {
      errors.push('City must be 1-50 characters long');
    }

    if (!state) errors.push('State is required');
    else if (!validator.isLength(state, { min: 1, max: 50 })) {
      errors.push('State must be 1-50 characters long');
    }

    if (!zipCode) errors.push('ZIP code is required');
    else if (!validator.isLength(zipCode, { min: 1, max: 20 })) {
      errors.push('ZIP code must be 1-20 characters long');
    }

    if (!country) errors.push('Country is required');
    else if (!validator.isLength(country, { min: 1, max: 50 })) {
      errors.push('Country must be 1-50 characters long');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Signin validation
const validateSignin = (req, res, next) => {
  const errors = [];
  const { email, password } = req.body;

  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (!password) errors.push('Password is required');
  else if (!isValidPassword(password)) errors.push('Password must be 6-128 characters long');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Forgot password validation
const validateForgotPassword = (req, res, next) => {
  const errors = [];
  const { email } = req.body;

  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Reset password validation
const validateResetPassword = (req, res, next) => {
  const errors = [];
  const { token, password } = req.body;

  if (!token) errors.push('Reset token is required');
  else if (!validator.isLength(token, { min: 10, max: 100 })) {
    errors.push('Invalid reset token format');
  }

  if (!password) errors.push('Password is required');
  else if (!isValidPassword(password)) errors.push('Password must be 6-128 characters long');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Email verification validation
const validateEmailVerification = (req, res, next) => {
  const { token } = req.params;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: 'Verification token is required'
    });
  }

  if (!validator.isLength(token, { min: 10, max: 100 })) {
    return res.status(400).json({
      success: false,
      message: 'Invalid verification token format'
    });
  }

  next();
};

// Resend verification validation
const validateResendVerification = (req, res, next) => {
  const errors = [];
  const { email } = req.body;

  if (!email) errors.push('Email is required');
  else if (!isValidEmail(email)) errors.push('Please provide a valid email address');

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

// Refresh token validation
const validateRefreshToken = (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      message: 'Refresh token is required'
    });
  }

  if (!validator.isLength(refreshToken, { min: 10, max: 500 })) {
    return res.status(400).json({
      success: false,
      message: 'Invalid refresh token format'
    });
  }

  next();
};

module.exports = {
  validateSignup,
  validateSignin,
  validateForgotPassword,
  validateResetPassword,
  validateEmailVerification,
  validateResendVerification,
  validateRefreshToken
};
