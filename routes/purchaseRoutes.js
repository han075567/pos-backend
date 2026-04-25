const express = require('express');
const router = express.Router();
const { createPurchase, getPurchases } = require('../controllers/purchaseController');

router.route('/').get(getPurchases).post(createPurchase);

module.exports = router;