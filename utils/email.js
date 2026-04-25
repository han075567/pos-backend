const nodemailer = require('nodemailer');

let transporter = null;
let emailEnabled = false;

try {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  emailEnabled = true;
  console.log('Gmail transporter configured');
} catch (err) {
  console.warn('Gmail transporter setup failed – emails will be logged to console');
}

const formatCurrency = (amount) => amount.toLocaleString() + ' Ks';

exports.sendLowStockAlert = async (products) => {
  if (!products || products.length === 0) return;
  const productList = products.map(p => `${p.name}: ${p.stock} left`).join('\n');
  const mailOptions = {
    from: `"POS System" <${process.env.EMAIL_USER}>`,
    to: process.env.ALERT_EMAIL,
    subject: 'Low Stock Alert',
    text: `Low stock:\n${productList}`
  };
  try {
    if (emailEnabled && transporter) {
      await transporter.sendMail(mailOptions);
      console.log('Low stock alert sent');
    } else {
      console.log('[EMAIL LOG] Low stock alert:\n', mailOptions);
    }
  } catch (err) {
    console.error('Low stock email failed:', err.message);
    console.log('[FALLBACK] Email content:', mailOptions);
  }
};

exports.sendInvoiceEmail = async (toEmail, customerName, order) => {
  if (!toEmail) return false;

  const storeName = process.env.STORE_NAME || 'KoKo & Bby Shop';
  const storeAddress = process.env.STORE_ADDRESS || 'East Dagon , Yangon, Myanmar';
  const storePhone = process.env.STORE_PHONE || '+95 9 755 678 206';


  const itemsRows = order.items.map(item => `
    <tr>
      <td style="padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
      <td style="padding: 12px; text-align: center; border-bottom: 1px solid #e5e7eb;">${item.quantity}</td>
      <td style="padding: 12px; text-align: right; border-bottom: 1px solid #e5e7eb;">${formatCurrency(item.price)}</td>
      <td style="padding: 12px; text-align: right; border-bottom: 1px solid #e5e7eb;">${formatCurrency(item.price * item.quantity)}</td>
    </tr>
  `).join('');


  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invoice from ${storeName}</title>
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background-color: #f3f4f6;
    }
    .invoice-container {
      max-width: 700px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.02);
    }
    .header {
      background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
      padding: 30px 30px 20px;
      color: white;
      text-align: center;
    }
    .store-name {
      font-size: 28px;
      font-weight: 700;
      letter-spacing: 1px;
      margin: 0 0 5px;
    }
    .store-details {
      font-size: 13px;
      opacity: 0.85;
      margin-top: 8px;
    }
    .invoice-title {
      font-size: 22px;
      font-weight: 600;
      margin-top: 15px;
      border-top: 1px solid rgba(255,255,255,0.3);
      display: inline-block;
      padding-top: 10px;
    }
    .content {
      padding: 30px;
    }
    .info-card {
      background-color: #f9fafb;
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 30px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 15px;
    }
    .info-label {
      font-weight: 600;
      color: #4b5563;
    }
    .info-value {
      color: #1f2937;
    }
    .items-table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    .items-table th {
      background-color: #f9fafb;
      padding: 12px;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
      text-align: left;
    }
    .items-table th:first-child { text-align: left; }
    .items-table th:nth-child(2) { text-align: center; }
    .items-table th:nth-child(3) { text-align: right; }
    .items-table th:last-child { text-align: right; }
    .total-section {
      background-color: #f9fafb;
      border-radius: 16px;
      padding: 20px;
      margin-top: 30px;
      text-align: right;
    }
    .total-label {
      font-size: 18px;
      font-weight: 600;
      color: #1f2937;
    }
    .total-amount {
      font-size: 28px;
      font-weight: 800;
      color: #059669;
    }
    .payment-method {
      margin-top: 10px;
      font-size: 14px;
      color: #6b7280;
    }
    .footer {
      background-color: #ffffff;
      padding: 20px 30px;
      text-align: center;
      border-top: 1px solid #e5e7eb;
      font-size: 13px;
      color: #9ca3af;
    }
    .thankyou {
      font-size: 15px;
      font-weight: 500;
      color: #1e3c72;
      margin-top: 8px;
    }
    @media (max-width: 600px) {
      .content { padding: 20px; }
      .info-row { flex-direction: column; gap: 4px; }
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div class="store-name">${storeName}</div>
      <div class="store-details">${storeAddress} | 📞 ${storePhone}</div>
      <div class="invoice-title">TAX INVOICE</div>
    </div>

    <div class="content">
      <div class="info-card">
        <div class="info-row">
          <span class="info-label">Customer</span>
          <span class="info-value">${customerName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Order ID</span>
          <span class="info-value">#${order._id.toString().slice(-6)}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Date</span>
          <span class="info-value">${new Date(order.createdAt).toLocaleString()}</span>
        </div>
      </div>

      <table class="items-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Qty</th>
            <th>Unit Price</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div class="total-section">
        <div class="total-label">Grand Total</div>
        <div class="total-amount">${formatCurrency(order.totalAmount)}</div>
        <div class="payment-method">Payment method: <strong>${order.paymentMethod.toUpperCase()}</strong></div>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for shopping with ${storeName}!</p>
      <p class="thankyou">We appreciate your business.</p>
    </div>
  </div>
</body>
</html>`;

  const mailOptions = {
    from: `"${storeName}" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Invoice #${order._id.toString().slice(-6)} from ${storeName}`,
    html
  };

  try {
    if (emailEnabled && transporter) {
      await transporter.sendMail(mailOptions);
      console.log(`Invoice sent to ${toEmail}`);
      return true;
    } else {
      console.log('[EMAIL LOG] Invoice would be sent:\n', mailOptions);
      return true;
    }
  } catch (err) {
    console.error(`Email failed to ${toEmail}:`, err.message);
    console.log('[FALLBACK] Email content:', mailOptions);
    return false;
  }
};