const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    totalSpent: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    pointsEarnedTotal: { type: Number, default: 0 },
    pointsRedeemedTotal: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Customer', customerSchema);