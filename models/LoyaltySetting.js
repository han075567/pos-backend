const mongoose = require('mongoose');

const loyaltySettingSchema = new mongoose.Schema({
    isEnabled: { type: Boolean, default: true },
    pointsPerKs: { type: Number, default: 1 },          // points earned per 1000 Ks spent
    pointsRedeemValue: { type: Number, default: 0.1 },  // 1 point = 0.1 Ks discount
    minPointsRedeem: { type: Number, default: 100 },
    active: { type: Boolean, default: true }
});

module.exports = mongoose.model('LoyaltySetting', loyaltySettingSchema);