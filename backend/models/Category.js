const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null // null indicates a global system default category
    },
    name: {
      type: String,
      required: [true, 'Please specify category name'],
      trim: true
    },
    type: {
      type: String,
      enum: ['Income', 'Expense'],
      required: [true, 'Please specify if this category is for Income or Expense']
    },
    icon: {
      type: String,
      default: 'Tags'
    },
    color: {
      type: String,
      default: '#22C55E'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Category', categorySchema);
