const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');

// Create a purchase (restock)
exports.createPurchase = async (req, res) => {
    try {
        const { purchaseName, supplierId, supplier, items, totalCost, storeId } = req.body;

        // Increase stock for each product
        for (let item of items) {
            const product = await Product.findById(item.productId);
            if (!product) return res.status(404).json({ message: `Product ${item.name} not found` });
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
        }

        const purchase = new Purchase({
            purchaseName: purchaseName || '',
            supplierId: supplierId || null,
            supplier: supplier || 'Unknown',
            items,
            totalCost,
            storeId: storeId || null
        });
        await purchase.save();

        // Update supplier totalPurchased and productsSupplied
        if (supplierId) {
            await Supplier.findByIdAndUpdate(supplierId, { $inc: { totalPurchased: totalCost } });
            const productIds = items.map(i => i.productId);
            await Supplier.findByIdAndUpdate(supplierId, { $addToSet: { productsSupplied: { $each: productIds } } });
        }

        // Emit real‑time stock update
        const io = req.app.get('io');
        if (io) io.emit('stockUpdated', { message: 'Stock increased via purchase' });

        res.status(201).json(purchase);
    } catch (err) {
        console.error('Purchase error:', err);
        res.status(400).json({ message: err.message });
    }
};

// Get all purchases
exports.getPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.find().populate('items.productId supplierId');
        res.json(purchases);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};