const Supplier = require('../models/Supplier');
const Purchase = require('../models/Purchase');
exports.getSuppliers = async (req, res) => {
    try {
        const suppliers = await Supplier.find().populate('productsSupplied');
        res.json(suppliers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.createSupplier = async (req, res) => {
    try {
        const supplier = new Supplier(req.body);
        await supplier.save();
        res.status(201).json(supplier);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Update a supplier
exports.updateSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
        res.json(supplier);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Delete a supplier
exports.deleteSupplier = async (req, res) => {
    try {
        const supplier = await Supplier.findByIdAndDelete(req.params.id);
        if (!supplier) return res.status(404).json({ message: 'Supplier not found' });
        res.json({ message: 'Supplier deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getSupplierPurchaseHistory = async (req, res) => {
    try {
        const { id } = req.params;
        const purchases = await Purchase.find({ supplierId: id })
            .populate('items.productId')
            .sort({ date: -1 })
            .limit(20);
        res.json(purchases);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getReorderSuggestions = async (req, res) => {
    try {
        const { id } = req.params;
        const purchases = await Purchase.find({ supplierId: id }).populate('items.productId');
        const productMap = new Map();
        for (let purchase of purchases) {
            for (let item of purchase.items) {
                const productId = item.productId._id;
                if (!productMap.has(productId)) {
                    productMap.set(productId, {
                        product: item.productId,
                        totalQty: 0,
                        purchaseCount: 0
                    });
                }
                const entry = productMap.get(productId);
                entry.totalQty += item.quantity;
                entry.purchaseCount++;
            }
        }
        const suggestions = Array.from(productMap.values()).map(entry => ({
            product: entry.product,
            avgOrderQty: Math.ceil(entry.totalQty / entry.purchaseCount),
            currentStock: entry.product.stock,
            suggestedOrder: Math.max(0, entry.avgOrderQty - entry.product.stock)
        })).filter(s => s.suggestedOrder > 0);
        res.json(suggestions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};