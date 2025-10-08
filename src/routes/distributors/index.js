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
const { authenticate, authorize } = require('../../middleware/auth');

// Validation rules
const distributorValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('address').notEmpty().withMessage('Address is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
  body('coordinates.coordinates').isArray().withMessage('Valid coordinates array is required'),
  body('coordinates.coordinates').custom((coords) => {
    if (!Array.isArray(coords) || coords.length !== 2) {
      throw new Error('Coordinates must be [longitude, latitude]');
    }
    const [lng, lat] = coords;
    if (typeof lng !== 'number' || typeof lat !== 'number') {
      throw new Error('Coordinates must be numbers');
    }
    if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
      throw new Error('Invalid coordinate ranges');
    }
    return true;
  }),
  body('type').optional().isIn(['distributor', 'store']).withMessage('Type must be distributor or store'),
  body('status').optional().isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('website').optional().isURL().withMessage('Valid URL is required')
];

// Public routes (for frontend)
router.get('/', getAllDistributors);

// Protected admin routes
router.get('/admin', authenticate, authorize('admin'), getAllDistributors);
router.get('/admin/:id', authenticate, authorize('admin'), getDistributorById);
router.post('/admin', authenticate, authorize('admin'), distributorValidation, createDistributor);
router.put('/admin/:id', authenticate, authorize('admin'), distributorValidation, updateDistributor);
router.delete('/admin/:id', authenticate, authorize('admin'), deleteDistributor);
router.patch('/admin/:id/toggle-status', authenticate, authorize('admin'), toggleDistributorStatus);

module.exports = router;
