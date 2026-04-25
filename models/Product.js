const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, default: 'General' },
    stock: { type: Number, default: 0 },
    alertThreshold: { type: Number, default: 5 },
    imageUrl: { type: String, default: '' },
    barcode: { type: String, unique: true, sparse: true }, // optional, can be null
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);