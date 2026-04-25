const User = require('../models/User');


exports.getUsers = async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
};


exports.getUserById = async (req, res) => {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
};


exports.createUser = async (req, res) => {
    const { name, email, password, role } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ id: user._id, name, email, role });
};


exports.updateUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.role = req.body.role || user.role;
    if (req.body.password) user.password = req.body.password;
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
};


exports.deleteUser = async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.deleteOne();
    res.json({ message: 'User deleted' });
};

exports.getUsers = async (req, res) => { res.json([]); };
exports.createUser = async (req, res) => { res.status(201).json({}); };
exports.updateUser = async (req, res) => { res.json({}); };
exports.deleteUser = async (req, res) => { res.json({}); };
