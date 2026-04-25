const axios = require('axios');


const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL;
const WHATSAPP_API_TOKEN = process.env.WHATSAPP_API_TOKEN;
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;


exports.sendOrderConfirmation = async (order, customerPhone) => {
    try {
        const message = `🛍️ *Order Confirmation*\n\nOrder #${order._id.slice(-6)}\nTotal: ${order.totalAmount.toLocaleString()} Ks\nPayment: ${order.paymentMethod}\n\nThank you for shopping with us!`;

        const response = await axios.post(
            `${WHATSAPP_API_URL}/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
            {
                messaging_product: 'whatsapp',
                to: customerPhone,
                type: 'text',
                text: { body: message }
            },
            {
                headers: {
                    Authorization: `Bearer ${WHATSAPP_API_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        console.log(`WhatsApp message sent to ${customerPhone}`);
        return response.data;
    } catch (err) {
        console.error('WhatsApp error:', err.response?.data || err.message);
    }
};

exports.sendOrderStatusUpdate = async (orderId, customerPhone, status) => {
    const message = `📦 *Order Status Update*\n\nOrder #${orderId.slice(-6)} is now *${status}*. Track your order at our store.`;

};