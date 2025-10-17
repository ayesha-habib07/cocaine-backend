const express = require('express');
const router = express.Router();
const { subscribe } = require('../controllers/newsletter');

router.post('/subscribe', subscribe);

module.exports = router;


