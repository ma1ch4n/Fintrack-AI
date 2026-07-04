const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Transaction must belong to a user']
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Transaction must be linked to a wallet/account']
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    },
    transactionType: {
      type: String,
      enum: ['income', 'expense', 'transfer', 'roundup', 'debt_payment'],
      required: [true, 'Please specify transaction type']
    },
    amount: {
      type: Number,
      required: [true, 'Please specify amount']
    },
    merchant: {
      type: String,
      trim: true,
      default: ''
    },
    paymentMethod: {
      type: String,
      default: 'Cash'
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    receiptImage: {
      type: String,
      default: ''
    },
    transactionDate: {
      type: Date,
      default: Date.now
    },
    isRecurring: {
      type: Boolean,
      default: false
    },
    debtId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Debt'
    },
    jarId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'PiggyJar'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Transaction', transactionSchema);
