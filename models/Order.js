const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    paymentMethod: {
        type: String,
        enum: ['cash', 'kpay', 'wave', 'points', 'card', 'stripe', 'paypal'],
        default: 'cash'
    },
    status: { type: String, enum: ['pending', 'completed', 'cancelled'], default: 'pending' },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    pointsRedeemed: { type: Number, default: 0 },
    cashAmount: { type: Number },
    changeAmount: { type: Number },
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    estimatedDeliveryDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);