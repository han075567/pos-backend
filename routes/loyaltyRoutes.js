const express = require('express');
const router = express.Router();
const { getSettings, updateSettings } = require('../controllers/loyaltyController');

router.route('/settings').get(getSettings).put(updateSettings);

module.exports = router;