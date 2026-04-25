const Delivery = require('../models/Delivery');

exports.getDeliveries = async (req, res) => {
    const deliveries = await Delivery.find().populate('orderId customerId');
    res.json(deliveries);
};

exports.createDelivery = async (req, res) => {
    const delivery = new Delivery(req.body);
    await delivery.save();
    res.status(201).json(delivery);
};

exports.updateDeliveryStatus = async (req, res) => {
    const delivery = await Delivery.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status, deliveredAt: req.body.status === 'delivered' ? new Date() : undefined },
        { returnDocument: 'after' }
    );
    res.json(delivery);
};