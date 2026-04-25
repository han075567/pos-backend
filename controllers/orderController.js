const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const LoyaltySetting = require('../models/LoyaltySetting');
const Delivery = require('../models/Delivery');
const { sendInvoiceEmail } = require('../utils/email');

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

exports.createOrder = async (req, res) => {
    try {
        const {
            items, totalAmount, paymentMethod, status = 'pending',
            customerId, pointsRedeemed = 0, cashAmount, changeAmount, storeId,
            deliveryAddress, estimatedDeliveryDate
        } = req.body;

        if (!items || !items.length) return res.status(400).json({ message: 'No items' });
        if (!storeId) return res.status(400).json({ message: 'Store ID required' });

        let settings = await LoyaltySetting.findOne();
        if (!settings) settings = await LoyaltySetting.create({});

        // Deduct stock
        for (let item of items) {
            const product = await Product.findById(item.productId);
            if (!product) return res.status(404).json({ message: `Product ${item.name} not found` });
            if (product.stock < item.quantity) return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
        }

        // Delivery fee
        const deliveryFee = (deliveryAddress && deliveryAddress.trim()) ? 4000 : 0;
        let finalOriginalTotal = totalAmount + deliveryFee;
        let finalAmount = finalOriginalTotal;
        let usedPoints = 0;
        if (settings.isEnabled && pointsRedeemed > 0) {
            const discount = pointsRedeemed * settings.pointsRedeemValue;
            finalAmount = Math.max(0, finalOriginalTotal - discount);
            usedPoints = pointsRedeemed;
        }

        if (paymentMethod === 'points' && finalAmount !== 0) {
            return res.status(400).json({ message: 'Points payment requires full coverage (including delivery fee).' });
        }

        // Estimated delivery date: if not provided and address exists, set to 3 days from now
        let deliveryDate = null;
        if (estimatedDeliveryDate && estimatedDeliveryDate.trim()) {
            deliveryDate = new Date(estimatedDeliveryDate);
        } else if (deliveryAddress && deliveryAddress.trim()) {
            deliveryDate = addDays(new Date(), 3);
        }

        const order = new Order({
            items,
            totalAmount: finalAmount,
            paymentMethod,
            status: 'pending',
            customerId: customerId || null,
            pointsRedeemed: usedPoints,
            storeId,
            cashAmount: cashAmount || null,
            changeAmount: changeAmount || null,
            estimatedDeliveryDate: deliveryDate
        });
        await order.save();

        // Create delivery record
        if (deliveryAddress && deliveryAddress.trim()) {
            await Delivery.create({
                orderId: order._id,
                customerId: customerId || null,
                address: deliveryAddress,
                status: 'pending',
                estimatedDate: deliveryDate
            });
            console.log(`Delivery created for order ${order._id} – will be auto‑delivered on ${deliveryDate?.toDateString()}`);
        }

        // Update customer points
        if (customerId) {
            const customer = await Customer.findById(customerId);
            if (customer) {
                if (usedPoints > 0) {
                    if (customer.points < usedPoints) return res.status(400).json({ message: 'Insufficient points' });
                    customer.points -= usedPoints;
                    customer.pointsRedeemedTotal += usedPoints;
                }
                if (settings.isEnabled) {
                    const pointsEarned = Math.floor(totalAmount * settings.pointsPerKs / 1000);
                    customer.points += pointsEarned;
                    customer.pointsEarnedTotal += pointsEarned;
                }
                customer.totalSpent += totalAmount;
                await customer.save();
                if (customer.email) {
                    sendInvoiceEmail(customer.email, customer.name, order).catch(err => console.error('Email error:', err));
                }
            }
        }

        const io = req.app.get('io');
        if (io) io.emit('stockUpdated', { message: 'Order placed' });

        res.status(201).json(order);
    } catch (err) {
        console.error(err);
        res.status(400).json({ message: err.message });
    }
};

exports.getOrders = async (req, res) => {
    const orders = await Order.find().populate('items.productId customerId');
    res.json(orders);
};

exports.cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.status !== 'pending') return res.status(400).json({ message: 'Only pending orders can be cancelled.' });
        for (let item of order.items) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
        }
        order.status = 'cancelled';
        await order.save();
        const io = req.app.get('io');
        if (io) io.emit('stockUpdated', { message: 'Order cancelled, stock restored' });
        res.json({ message: 'Order cancelled successfully', order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.completeOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        if (order.status !== 'pending') return res.status(400).json({ message: 'Only pending orders can be marked as completed.' });
        order.status = 'completed';
        await order.save();
        res.json({ message: 'Order marked as completed', order });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};