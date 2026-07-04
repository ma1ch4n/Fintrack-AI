const mongoose = require('mongoose');

const piggyJarSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name for the Piggy Jar / Alkansya'],
      trim: true
    },
    currentAmount: {
      type: Number,
      default: 0
    },
    targetAmount: {
      type: Number,
      default: 0
    },
    roundUpEnabled: {
      type: Boolean,
      default: false
    },
    roundUpTo: {
      type: Number,
      enum: [10, 50, 100],
      default: 10
    },
    linkedAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Piggy Jar must belong to a user']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('PiggyJar', piggyJarSchema);
