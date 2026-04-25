const Product = require('../models/Product');
const { sendLowStockAlert, sendTestEmail } = require('../utils/email');

exports.sendLowStockAlertEmail = async (req, res) => {
    try {
        const lowStockProducts = await Product.find({
            $expr: { $lte: ['$stock', '$alertThreshold'] }
        });
        if (lowStockProducts.length === 0) {
            return res.json({ message: 'No low stock products found' });
        }
        await sendLowStockAlert(lowStockProducts);
        res.json({ message: `Alert sent for ${lowStockProducts.length} products` });
    } catch (err) {
        console.error('Low stock alert error:', err);
        res.status(500).json({ message: err.message });
    }
};

exports.testEmail = async (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email address required' });
    const sent = await sendTestEmail(email);
    if (sent) res.json({ message: 'Test email sent successfully' });
    else res.status(500).json({ message: 'Failed to send test email' });
};