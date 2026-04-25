const Return = require('../models/Return');
const Order = require('../models/Order');
const Product = require('../models/Product');


exports.createReturn = async (req, res) => {
    try {
        const { orderId, customerId, items, reason } = req.body;

        for (let item of items) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
        }

        const totalRefund = items.reduce((sum, i) => sum + i.refundAmount, 0);
        const returnRecord = new Return({ orderId, customerId, items, totalRefund, reason });
        await returnRecord.save();

        const io = req.app.get('io');
        if (io) io.emit('stockUpdated', { message: 'Return processed, stock restored' });

        res.status(201).json(returnRecord);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getReturns = async (req, res) => {
    try {
        const returns = await Return.find().populate('orderId customerId');
        res.json(returns);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};