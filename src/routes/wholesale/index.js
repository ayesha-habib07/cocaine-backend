const express = require('express');
const router = express.Router();

const { createInquiry, listInquiries, approveInquiry, rejectInquiry } = require('../../controllers/wholesale');
const { authenticate, authorize } = require('../../middleware/auth');

// Public: submit a wholesale inquiry
router.post('/inquiries', createInquiry);

// Admin: list inquiries
router.get('/inquiries', authenticate, authorize('admin'), listInquiries);

// Admin: approve/reject
router.post('/inquiries/:id/approve', authenticate, authorize('admin'), approveInquiry);
router.post('/inquiries/:id/reject', authenticate, authorize('admin'), rejectInquiry);

module.exports = router;


