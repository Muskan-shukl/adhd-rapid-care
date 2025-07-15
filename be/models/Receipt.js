const mongoose = require('mongoose');

const ReceiptSchema = new mongoose.Schema({
  patient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  payment: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Payment', 
    required: true 
  },
  
  // Receipt identification
  receiptNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  receiptType: {
    type: String,
    enum: ['payment_confirmation', 'official_service'],
    required: true,
    default: 'payment_confirmation'
  },
  
  // Type field for distinguishing receipt types
  type: {
    type: String,
    enum: ['type1', 'type2', 'payment_confirmation'],
    default: 'payment_confirmation'
  },
  
  // Payment details
  amountPaid: {
    type: Number,
    required: function() {
      return this.type === 'payment_confirmation' || this.receiptType === 'payment_confirmation';
    }
  },
  currency: {
    type: String,
    default: 'AUD'
  },
  paymentMethod: {
    type: String,
    required: function() {
      return this.type === 'payment_confirmation' || this.receiptType === 'payment_confirmation';
    }
  },
  transactionId: {
    type: String,
    required: false
  },
  paymentDate: {
    type: Date,
    required: true
  },
  
  // Service information
  serviceDescription: {
    type: String,
    default: 'ADHD Assessment Package - Online Consultation & Support'
  },
  
  // Receipt generation
  generatedDate: { 
    type: Date, 
    default: Date.now 
  },
  pdfUrl: {
    type: String
  },
  
  // Patient information
  patientName: {
    type: String,
    required: false
  },
  
  // Email tracking
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  },
  emailAddress: {
    type: String
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['draft', 'generated', 'sent'],
    default: 'draft'
  },
  
  // Disclaimers for Type 1 receipts
  includeDisclaimer: {
    type: Boolean,
    default: true
  },
  disclaimerText: {
    type: String,
    default: 'This is a payment confirmation only. An official Medicare-compliant receipt will be issued after your consultation is completed.'
  },
  
  // Audit trail
  generatedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { 
  timestamps: true 
});

// Indexes
ReceiptSchema.index({ patient: 1 });
ReceiptSchema.index({ payment: 1 });
ReceiptSchema.index({ receiptType: 1 });
ReceiptSchema.index({ receiptNumber: 1 });
ReceiptSchema.index({ status: 1 });
ReceiptSchema.index({ paymentDate: 1 });

// Pre-save middleware to auto-generate receipt number
ReceiptSchema.pre('save', async function(next) {
  if (this.isNew && !this.receiptNumber) {
    const prefix = this.receiptType === 'payment_confirmation' ? 'PC' : 'OSR';
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substring(2, 4).toUpperCase();
    this.receiptNumber = `${prefix}-${timestamp}-${random}`;
  }
  next();
});

// Instance method to generate PDF
ReceiptSchema.methods.generatePDF = async function() {
  // This will integrate with the PDF generation service
  this.status = 'generated';
  this.generatedDate = new Date();
  
  // Set PDF URL (will be handled by controller)
  if (!this.pdfUrl) {
    this.pdfUrl = `/receipts/pdf/${this.receiptNumber}.pdf`;
  }
  
  return this.save();
};

// Instance method to send email
ReceiptSchema.methods.sendEmail = async function(emailAddress) {
  if (!emailAddress) {
    throw new Error('Email address is required');
  }
  
  this.emailSent = true;
  this.emailSentAt = new Date();
  this.emailAddress = emailAddress;
  this.status = 'sent';
  
  return this.save();
};

// Instance method to mark as complete (generated + sent)
ReceiptSchema.methods.markComplete = async function(pdfUrl, emailAddress) {
  this.pdfUrl = pdfUrl;
  this.emailAddress = emailAddress;
  this.emailSent = true;
  this.emailSentAt = new Date();
  this.status = 'sent';
  
  return this.save();
};

// Static method to find receipts by patient
ReceiptSchema.statics.findByPatient = function(patientId, receiptType = null) {
  const query = { patient: patientId };
  if (receiptType) {
    query.receiptType = receiptType;
  }
  return this.find(query)
    .populate('payment')
    .sort({ createdAt: -1 });
};

// Static method to find receipt by payment
ReceiptSchema.statics.findByPayment = function(paymentId) {
  return this.findOne({ payment: paymentId });
};

module.exports = mongoose.model('Receipt', ReceiptSchema); 