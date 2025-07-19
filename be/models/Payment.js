const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
  amountCents: Number,
  currency: { type: String, default: 'AUD' },
  type: {
    type: String,
    enum: ['monthly_subscription', 'weekly_subscription', 'custom_price']
  },
  stripePaymentIntentId: String,
  stripeSubscriptionId: String, // For subscription payments
  afterpayOrderId: String,
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  invoiceUrl: String,
  refundAmountCents: { type: Number, default: 0 },
  completedAt: Date,
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true });

// Index for faster queries
PaymentSchema.index({ patient: 1 });
PaymentSchema.index({ stripePaymentIntentId: 1 });
PaymentSchema.index({ stripeSubscriptionId: 1 });
PaymentSchema.index({ afterpayOrderId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ type: 1 });
PaymentSchema.index({ 'metadata.sessionId': 1 });

module.exports = mongoose.model('Payment', PaymentSchema); 