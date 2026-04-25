const LoyaltySetting = require('../models/LoyaltySetting');

exports.getSettings = async (req, res) => {
    let settings = await LoyaltySetting.findOne();
    if (!settings) settings = await LoyaltySetting.create({});
    res.json(settings);
};

exports.updateSettings = async (req, res) => {
    let settings = await LoyaltySetting.findOne();
    if (!settings) settings = new LoyaltySetting();
    const { isEnabled, pointsPerKs, pointsRedeemValue, minPointsRedeem } = req.body;
    if (isEnabled !== undefined) settings.isEnabled = isEnabled;
    if (pointsPerKs !== undefined) settings.pointsPerKs = pointsPerKs;
    if (pointsRedeemValue !== undefined) settings.pointsRedeemValue = pointsRedeemValue;
    if (minPointsRedeem !== undefined) settings.minPointsRedeem = minPointsRedeem;
    await settings.save();
    res.json(settings);
};