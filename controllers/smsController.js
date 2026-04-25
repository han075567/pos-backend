let client = null;
let twilioInitialized = false;

try {
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        const twilio = require('twilio');
        client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        twilioInitialized = true;
        console.log('Twilio SMS ready');
    } else {
        console.warn('Twilio credentials missing – SMS notifications disabled');
    }
} catch (err) {
    console.error('Twilio initialization failed:', err.message);
}

exports.sendOrderSMS = async (toPhone, order) => {
    if (!twilioInitialized || !client) {
        console.log('SMS disabled – skipping');
        return;
    }
    try {
        const message = `Order #${order._id.toString().slice(-6)} placed. Total: ${order.totalAmount} Ks. Thank you!`;
        await client.messages.create({
            body: message,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: toPhone
        });
        console.log(`SMS sent to ${toPhone}`);
    } catch (err) {
        console.error('SMS error:', err);
    }
};