const mongoose = require('mongoose');

const accountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Account must belong to a user']
    },
    accountName: {
      type: String,
      required: [true, 'Please provide a name for this account'],
      trim: true
    },
    accountType: {
      type: String,
      enum: ['Cash', 'Bank', 'E-Wallet', 'PiggyBank', 'Liability'],
      default: 'Cash'
    },
    balance: {
      type: Number,
      default: 0
    },
    color: {
      type: String,
      default: '#22C55E'
    },
    icon: {
      type: String,
      default: 'Wallet'
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Account', accountSchema);
