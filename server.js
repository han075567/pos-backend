require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const Handlebars = require('handlebars');
const path = require('path');
const multer = require('multer');

// Models
const Store = require('./models/Store');
const User = require('./models/User');

// Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const customerRoutes = require('./routes/customerRoutes');
const deliveryRoutes = require('./routes/deliveryRoutes');
const reportRoutes = require('./routes/reportRoutes');
const returnRoutes = require('./routes/returnRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const loyaltyRoutes = require('./routes/loyaltyRoutes');
const emailRoutes = require('./routes/emailRoutes');
const storeRoutes = require('./routes/storeRoutes');
const userRoutes = require('./routes/userRoutes');

// Connect to MongoDB
connectDB();

// Handlebars helper for email templates
Handlebars.registerHelper('multiply', (a, b) => a * b);

// Create default admin user
const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ email: 'admin@pos.com' });
    if (!adminExists) {
      await User.create({ name: 'Admin', email: 'admin@pos.com', password: '123456', role: 'admin' });
      console.log('✅ Default admin created: admin@pos.com / 123456');
    }
  } catch (err) { console.error(err); }
};

// Create default store
const createDefaultStore = async () => {
  try {
    const storeCount = await Store.countDocuments();
    if (storeCount === 0) {
      await Store.create({ name: 'Main Store', location: 'Default', isActive: true });
      console.log('✅ Default store created: Main Store');
    }
  } catch (err) { console.error(err); }
};

createDefaultAdmin();
createDefaultStore();

// Cron job: Auto‑delivery after 3 days (if not in test environment)
if (process.env.NODE_ENV !== 'test') {
  require('./scripts/autoDelivery');
}

const app = express();
const server = http.createServer(app);

// CORS – allow your frontend domains
const allowedOrigins = process.env.NODE_ENV === 'production'
  ? ['https://your-frontend-domain.vercel.app']  // Replace with your actual frontend URL
  : ['http://localhost:3000', 'http://localhost:3001'];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Helper to safely mount routes
const useRoute = (path, router) => {
  if (router && typeof router === 'function') {
    app.use(path, router);
  } else {
    console.warn(`⚠️ Route ${path} not loaded – router missing or invalid`);
  }
};

// Register routes
useRoute('/api/auth', authRoutes);
useRoute('/api/products', productRoutes);
useRoute('/api/orders', orderRoutes);
useRoute('/api/purchases', purchaseRoutes);
useRoute('/api/customers', customerRoutes);
useRoute('/api/deliveries', deliveryRoutes);
useRoute('/api/reports', reportRoutes);
useRoute('/api/returns', returnRoutes);
useRoute('/api/expenses', expenseRoutes);
useRoute('/api/loyalty', loyaltyRoutes);
useRoute('/api/email', emailRoutes);
useRoute('/api/stores', storeRoutes);
useRoute('/api/suppliers', supplierRoutes);
useRoute('/api/users', userRoutes);

// Socket.io
const io = new Server(server, { cors: { origin: allowedOrigins, methods: ['GET', 'POST'] } });
app.set('io', io);
io.on('connection', (socket) => {
  console.log('New client connected');
  socket.on('disconnect', () => console.log('Client disconnected'));
});

// Debug route to manually trigger delivery update (optional)
const { updateDeliveries } = require('./scripts/autoDelivery');
app.get('/api/debug/update-deliveries', async (req, res) => {
  await updateDeliveries();
  res.json({ message: 'Delivery update triggered' });
});

// Ensure uploads directory exists
const fs = require('fs');
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));