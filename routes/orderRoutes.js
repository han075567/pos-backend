const express = require('express');
const router = express.Router();
const { createOrder, getOrders, cancelOrder, completeOrder } = require('../controllers/orderController');

router.route('/').get(getOrders).post(createOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/complete', completeOrder);

module.exports = router;