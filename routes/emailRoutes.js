const express = require('express');
const router = express.Router();
const { sendLowStockAlertEmail } = require('../controllers/emailController');

router.post('/low-stock-alert', sendLowStockAlertEmail);

module.exports = router;