// Middleware to check if user can access customized pricing
const requirePricingAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (!req.user.canAccessCustomizedPricing()) {
    return res.status(403).json({
      success: false,
      message: 'Customized pricing access requires admin approval. Your registration is currently pending review.',
      requiresApproval: true,
      registrationStatus: req.user.registrationStatus
    });
  }

  next();
};

// Middleware to check pricing access but allow with limited access
const checkPricingAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  // Add pricing access info to request
  req.hasPricingAccess = req.user.canAccessCustomizedPricing();
  req.registrationStatus = req.user.registrationStatus;
  
  next();
};

module.exports = {
  requirePricingAccess,
  checkPricingAccess
};
