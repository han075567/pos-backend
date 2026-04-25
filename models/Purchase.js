const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: String,
    quantity: { type: Number, required: true },
    costPrice: { type: Number, required: true }
});

const purchaseSchema = new mongoose.Schema({
    purchaseName: { type: String, default: '' },
    supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
    supplier: { type: String, required: true },
    items: [purchaseItemSchema],
    totalCost: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' }
});

module.exports = mongoose.model('Purchase', purchaseSchema);