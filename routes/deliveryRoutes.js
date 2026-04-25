const express = require('express');
const router = express.Router();
const { getDeliveries, createDelivery, updateDeliveryStatus } = require('../controllers/deliveryController');

router.route('/').get(getDeliveries).post(createDelivery);
router.put('/:id', updateDeliveryStatus);

module.exports = router;