const Product = require('../models/Product');

// Get products (filter by storeId)
exports.getProducts = async (req, res) => {
    try {
        const { storeId } = req.query;
        const filter = storeId ? { storeId } : {};
        const products = await Product.find(filter);
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Create product (barcode optional)
exports.createProduct = async (req, res) => {
    try {
        const productData = { ...req.body };
        if (!productData.barcode) productData.barcode = undefined; // allow empty
        if (req.file) productData.imageUrl = `/uploads/${req.file.filename}`;
        const product = new Product(productData);
        await product.save();
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const productData = { ...req.body };
        if (req.file) productData.imageUrl = `/uploads/${req.file.filename}`;
        const product = await Product.findByIdAndUpdate(req.params.id, productData, { returnDocument: 'after' });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Low stock products
exports.getLowStockProducts = async (req, res) => {
    try {
        const { storeId } = req.query;
        const filter = storeId ? { storeId, $expr: { $lte: ['$stock', '$alertThreshold'] } } : { $expr: { $lte: ['$stock', '$alertThreshold'] } };
        const products = await Product.find(filter);
        const suggestions = products.map(p => ({ ...p.toObject(), suggestedOrder: p.alertThreshold * 2 - p.stock }));
        res.json(suggestions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};