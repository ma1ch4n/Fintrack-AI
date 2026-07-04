const mongoose = require('mongoose');

const debtSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: ['payable', 'receivable'],
        message: 'Type must be payable (babayaran ko) or receivable (sisingilin ko)'
      },
      required: [true, 'Please specify if this debt is payable or receivable']
    },
    personName: {
      type: String,
      required: [true, 'Please provide the name of the person/entity'],
      trim: true
    },
    amount: {
      type: Number,
      required: [true, 'Please specify the starting amount']
    },
    remainingAmount: {
      type: Number,
      required: true
    },
    dueDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ['unpaid', 'partial', 'paid', 'overdue'],
      default: 'unpaid'
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account'
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Debt must belong to a user']
    },
    note: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Pre-save hook to set remainingAmount initially
debtSchema.pre('save', function (next) {
  if (this.isNew && this.remainingAmount === undefined) {
    this.remainingAmount = this.amount;
  }
  next();
});

module.exports = mongoose.model('Debt', debtSchema);
