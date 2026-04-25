const Order = require('../models/Order');
const Product = require('../models/Product');
const Expense = require('../models/Expense');


exports.getSalesReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const orders = await Order.find({
            createdAt: { $gte: start, $lte: end },
            status: 'completed'
        }).populate('items.productId');

        const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        const totalOrders = orders.length;


        const productSales = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                if (!productSales[item.name]) productSales[item.name] = { quantity: 0, revenue: 0 };
                productSales[item.name].quantity += item.quantity;
                productSales[item.name].revenue += item.price * item.quantity;
            });
        });
        const topProducts = Object.entries(productSales).map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.revenue - a.revenue).slice(0, 10);


        const dailyBreakdown = {};
        orders.forEach(order => {
            const date = order.createdAt.toISOString().split('T')[0];
            if (!dailyBreakdown[date]) dailyBreakdown[date] = { sales: 0, orders: 0 };
            dailyBreakdown[date].sales += order.totalAmount;
            dailyBreakdown[date].orders += 1;
        });

        res.json({
            startDate: startDate,
            endDate: endDate,
            totalSales,
            totalOrders,
            topProducts,
            dailyBreakdown: Object.entries(dailyBreakdown).map(([date, data]) => ({ date, ...data })),
            orders: orders.map(o => ({
                id: o._id,
                date: o.createdAt,
                total: o.totalAmount,
                items: o.items.length,
                paymentMethod: o.paymentMethod
            }))
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


exports.getProfitReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const orders = await Order.find({
            createdAt: { $gte: start, $lte: end },
            status: 'completed'
        });
        const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

        const expenses = await Expense.find({
            date: { $gte: start, $lte: end }
        });
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

        const netProfit = totalRevenue - totalExpenses;


        const expenseBreakdown = {};
        expenses.forEach(e => {
            expenseBreakdown[e.category] = (expenseBreakdown[e.category] || 0) + e.amount;
        });

        res.json({
            startDate,
            endDate,
            totalRevenue,
            totalExpenses,
            netProfit,
            expenseBreakdown
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};