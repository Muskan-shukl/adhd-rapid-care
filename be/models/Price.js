const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  weeklyPriceId: {
    type: String,
    required: true,
    trim: true
  },
  monthlyPriceId: {
    type: String,
    required: true,
    trim: true
  },
  reschedulePriceId: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Price', priceSchema);
