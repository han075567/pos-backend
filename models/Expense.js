const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    category: {
        type: String,
        required: true,
        enum: ['rent', 'salary', 'utilities', 'supplies', 'marketing', 'other']
    },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    paymentMethod: { type: String, enum: ['cash', 'bank', 'card'], default: 'cash' },
    receipt: { type: String } // optional image URL
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);