const cron = require('node-cron');
const Delivery = require('../models/Delivery');

const updateDeliveries = async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const result = await Delivery.updateMany(
            {
                estimatedDate: { $lte: today },
                status: 'pending'
            },
            { status: 'delivered', deliveredAt: new Date() }
        );
        if (result.modifiedCount > 0) {
            console.log(`✅ Auto‑delivered ${result.modifiedCount} deliveries (3 days passed).`);
        }
    } catch (err) {
        console.error('Auto‑delivery error:', err);
    }
};

// Run every day at midnight
cron.schedule('0 0 * * *', () => {
    console.log('Running daily delivery auto‑update...');
    updateDeliveries();
});

console.log('Auto‑delivery cron job scheduled (daily at midnight).');

module.exports = { updateDeliveries };