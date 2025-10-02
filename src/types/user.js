// User roles - simplified system
const USER_ROLES = {
  ADMIN: 'admin',
  DISTRIBUTOR: 'distributor',
  WHOLESALER: 'wholesaler',
  CUSTOMER: 'customer',
  GUEST: 'guest'
};

// Pricing tiers - all users get retail by default unless specified
const PRICING_TIERS = {
  [USER_ROLES.ADMIN]: 'retail',        // Admin gets retail pricing
  [USER_ROLES.DISTRIBUTOR]: 'distributor', // Lowest price for distributors
  [USER_ROLES.WHOLESALER]: 'wholesale',   // Medium price for wholesalers
  [USER_ROLES.CUSTOMER]: 'retail',     // Standard retail price for customers
  [USER_ROLES.GUEST]: 'retail'         // Guests get retail pricing by default
};

module.exports = {
  USER_ROLES,
  PRICING_TIERS
};
