const express = require('express');
const router = express.Router();

// Import auth controllers
const {
  register,
  login,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  resendVerification
} = require('../../controllers/auth');

// Import validation middleware
const {
  validateSignup,
  validateSignin,
  validateForgotPassword,
  validateResetPassword,
  validateEmailVerification,
  validateResendVerification,
  validateRefreshToken
} = require('../../validators/authValidation');

// Import auth middleware
const { authenticate } = require('../../middleware/auth');

// Public routes
router.post('/register', validateSignup, register);
router.post('/login', validateSignin, login);
router.post('/refresh-token', validateRefreshToken, refreshToken);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);
router.get('/verify-email/:token', validateEmailVerification, verifyEmail);
router.post('/resend-verification', validateResendVerification, resendVerification);

// Protected routes
router.post('/logout', authenticate, logout);

module.exports = router;
