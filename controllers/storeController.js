const Store = require('../models/Store');

exports.getStores = async (req, res) => {
    const stores = await Store.find({ isActive: true });
    res.json(stores);
};

exports.createStore = async (req, res) => {
    const store = new Store(req.body);
    await store.save();
    res.status(201).json(store);
};

exports.updateStore = async (req, res) => {
    const store = await Store.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' });
    res.json(store);
};

exports.deleteStore = async (req, res) => {
    await Store.findByIdAndDelete(req.params.id);
    res.json({ message: 'Store deleted' });
};