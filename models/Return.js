const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    quantity: { type: Number, required: true },
    price: Number,
    refundAmount: { type: Number, required: true }
});

const returnSchema = new mongoose.Schema({
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    items: [returnItemSchema],
    totalRefund: { type: Number, required: true },
    reason: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'completed'], default: 'completed' },
    returnedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Return', returnSchema);