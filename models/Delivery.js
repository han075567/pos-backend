const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    address: { type: String, required: true },
    status: { type: String, enum: ['pending', 'delivered'], default: 'pending' }, // only pending/delivered
    estimatedDate: { type: Date },
    deliveredAt: Date,
    trackingNumber: String
}, { timestamps: true });

module.exports = mongoose.model('Delivery', deliverySchema);