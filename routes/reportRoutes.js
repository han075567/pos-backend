const express = require('express');
const router = express.Router();
const { getSalesReport, getProfitReport } = require('../controllers/reportController');

router.get('/sales', getSalesReport);
router.get('/profit', getProfitReport);

module.exports = router;