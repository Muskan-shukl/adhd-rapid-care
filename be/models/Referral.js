const mongoose = require('mongoose');

const ReferralSchema = new mongoose.Schema({
  patient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  // GP Details (entered by patient)
  gpName: { 
    type: String, 
    required: true,
    trim: true 
  },
  gpProviderNumber: { 
    type: String, 
    required: true,
    trim: true,
    match: [/^\d{6}[A-Z]?$/, 'Provider number must be 6 digits optionally followed by a letter']
  },
  referralDate: { 
    type: Date, 
    required: true 
  },
  
  // File upload
  documentUrl: { 
    type: String, 
    required: true 
  },
  documentFileName: {
    type: String,
    required: true
  },
  documentFileSize: {
    type: Number
  },
  documentFileType: {
    type: String,
    enum: ['pdf', 'jpg', 'jpeg', 'png'],
    required: true
  },
  
  // Verification workflow
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  verifiedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' // Psychiatrist who verified
  },
  verificationDate: { 
    type: Date 
  },
  verificationNotes: {
    type: String,
    trim: true
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending'
  },
  
  // Referral validity (12 months from referral date)
  expiryDate: { 
    type: Date
    // Not required - calculated automatically in pre-save hook
  },
  
  // Rejection details
  rejectionReason: {
    type: String
  },
  
  // Booking restrictions
  canBook: {
    type: Boolean,
    default: false
  }
}, { 
  timestamps: true 
});

// Indexes
ReferralSchema.index({ patient: 1 });
ReferralSchema.index({ status: 1 });
ReferralSchema.index({ isVerified: 1 });
ReferralSchema.index({ verifiedBy: 1 });
ReferralSchema.index({ expiryDate: 1 });

// Virtual to check if referral is expired
ReferralSchema.virtual('isExpired').get(function() {
  return new Date() > this.expiryDate;
});

// Pre-save middleware to calculate expiry date (12 months from referral date)
ReferralSchema.pre('save', function(next) {
  if (this.isNew || this.isModified('referralDate')) {
    const expiry = new Date(this.referralDate);
    expiry.setFullYear(expiry.getFullYear() + 1);
    this.expiryDate = expiry;
  }
  
  // Update status based on verification and expiry
  if (this.isExpired) {
    this.status = 'expired';
    this.canBook = false;
  } else if (this.isVerified) {
    this.status = 'verified';
    this.canBook = true;
  }
  
  next();
});

// Instance method to verify referral
ReferralSchema.methods.verify = function(psychiatristId, notes = '') {
  if (this.isExpired) {
    throw new Error('Cannot verify expired referral');
  }
  
  this.isVerified = true;
  this.verifiedBy = psychiatristId;
  this.verificationDate = new Date();
  this.verificationNotes = notes;
  this.status = 'verified';
  this.canBook = true;
  
  return this.save();
};

// Instance method to reject referral
ReferralSchema.methods.reject = function(psychiatristId, reason) {
  this.isVerified = false;
  this.verifiedBy = psychiatristId;
  this.verificationDate = new Date();
  this.rejectionReason = reason;
  this.status = 'rejected';
  this.canBook = false;
  
  return this.save();
};

// Static method to find pending verifications
ReferralSchema.statics.findPendingVerifications = function() {
  return this.find({
    status: 'pending',
    expiryDate: { $gt: new Date() }
  }).populate('patient', 'name email');
};

// Static method to find active referral for patient
ReferralSchema.statics.findActiveForPatient = function(patientId) {
  return this.findOne({
    patient: patientId,
    status: 'verified',
    canBook: true,
    expiryDate: { $gt: new Date() }
  });
};

module.exports = mongoose.model('Referral', ReferralSchema); 