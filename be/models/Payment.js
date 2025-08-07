const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
  amountCents: Number,
  currency: { type: String, default: 'AUD' },
  type: {
    type: String,
    enum: ['monthly_subscription', 'weekly_subscription', 'custom_price', 'reschedule_payment']
  },
    stripeCheckoutSessionId: String,  // Store Checkout Session ID
  stripePaymentIntentId: String,    // Store Payment Intent ID
  stripeSubscriptionId: String,      // For subscription payments
  afterpayOrderId: String,
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'cancellation_pending'],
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
PaymentSchema.index({ stripeCheckoutSessionId: 1 });
PaymentSchema.index({ stripePaymentIntentId: 1 });
PaymentSchema.index({ stripeSubscriptionId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ type: 1 });
PaymentSchema.index({ 'metadata.sessionId': 1 });

// Post-save hook to update PatientProfile when Payment status changes
PaymentSchema.post('save', async function(doc) {
  try {
    // Only trigger update when payment is completed
    if (doc.status === 'completed' && doc.patient) {
      console.log('🔄 Payment completed, updating PatientProfile...');
      const PatientProfile = require('./PatientProfile');
      
      const patientProfile = await PatientProfile.findById(doc.patient);
      if (patientProfile) {
        await patientProfile.updateCarePlanOnboardingStatus();
        console.log('✅ PatientProfile updated after Payment completion');
      } else {
        console.log('⚠️ PatientProfile not found for patient:', doc.patient);
      }
    }
  } catch (error) {
    console.error('❌ Error updating PatientProfile after Payment save:', error);
  }
});

module.exports = mongoose.model('Payment', PaymentSchema); 