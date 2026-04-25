const express = require('express');
const router = express.Router();
const { createReturn, getReturns } = require('../controllers/returnController');

router.route('/').get(getReturns).post(createReturn);

module.exports = router;