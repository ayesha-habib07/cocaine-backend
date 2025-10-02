const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllDistributors,
  getDistributorById,
  createDistributor,
  updateDistributor,
  deleteDistributor,
  toggleDistributorStatus
} = require('../../controllers/distributors');
const { authenticateToken, requireAdmin } = require('../../middleware/auth');

// Validation rules
const distributorValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
  body('coordinates.lat').isNumeric().withMessage('Valid latitude is required'),
  body('coordinates.lng').isNumeric().withMessage('Valid longitude is required'),
  body('type').optional().isIn(['distributor', 'store']).withMessage('Type must be distributor or store'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('website').optional().isURL().withMessage('Valid URL is required')
];

// Public routes (for frontend)
router.get('/', getAllDistributors);

// Protected admin routes
router.get('/admin', authenticateToken, requireAdmin, getAllDistributors);
router.get('/admin/:id', authenticateToken, requireAdmin, getDistributorById);
router.post('/admin', authenticateToken, requireAdmin, distributorValidation, createDistributor);
router.put('/admin/:id', authenticateToken, requireAdmin, distributorValidation, updateDistributor);
router.delete('/admin/:id', authenticateToken, requireAdmin, deleteDistributor);
router.patch('/admin/:id/toggle-status', authenticateToken, requireAdmin, toggleDistributorStatus);

module.exports = router;
