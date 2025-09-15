const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  // Test Mode Configuration
  testMode: {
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
    },
    stripeSecretKey: {
      type: String,
      required: true,
      trim: true
    },
    stripePublishableKey: {
      type: String,
      required: true,
      trim: true
    },
    stripeWebhookSecret: {
      type: String,
      required: true,
      trim: true
    }
  },
  // Live Mode Configuration
  liveMode: {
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
    },
    stripeSecretKey: {
      type: String,
      required: true,
      trim: true
    },
    stripePublishableKey: {
      type: String,
      required: true,
      trim: true
    },
    stripeWebhookSecret: {
      type: String,
      required: true,
      trim: true
    }
  },
  // Current mode (test or live)
  currentMode: {
    type: String,
    enum: ['test', 'live'],
    default: 'test'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Price', priceSchema);
