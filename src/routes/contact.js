const express = require('express');
const router = express.Router();

const contactController = require('../controllers/contact');

// Public endpoint to send contact form email
router.post('/', contactController.sendContactEmail);

module.exports = router;


