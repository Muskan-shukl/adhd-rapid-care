const mongoose = require('mongoose');

const OfficialReceiptSchema = new mongoose.Schema({
  // Basic identification
  patient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  session: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Session', 
    required: true 
  },
  receiptNumber: { 
    type: String, 
    required: true, 
    unique: true 
  },
  
  // Service details
  serviceDate: {
    type: Date,
    required: true
  },
  consultationDuration: {
    type: Number,
    required: true,
    min: 20 // Minimum 20 minutes for Medicare
  },
  
  // Doctor/Provider details
  doctorId: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true
  },
  doctorName: {
    type: String,
    required: true
  },
  medicareProviderNumber: {
    type: String,
    default: '456789A'
  },
  
  // Practice information
  practiceName: {
    type: String,
    default: 'ADHDRapidCare'
  },
  practiceAddress: {
    type: String,
    default: '123 King St, Sydney NSW 2000'
  },
  practicePhone: {
    type: String,
    default: '+61 2 9123 4567'
  },
  practiceEmail: {
    type: String,
    default: 'support@adhdrapidcare.com'
  },
  abn: {
    type: String,
    default: '12 345 678 910'
  },
  
  // Patient details
  patientName: {
    type: String,
    required: true
  },
  patientEmail: {
    type: String,
    required: true
  },
  
  // GP Referral information
  referralInfo: {
    gpName: {
      type: String,
      default: 'GP Name Not Available'
    },
    gpProviderNumber: {
      type: String,
      default: 'Provider Number Not Available'
    },
    referralDate: {
      type: Date,
      default: Date.now
    }
  },
  
  // Medicare details
  medicareItem: {
    itemNumber: {
      type: String,
      required: true
    },
    itemDescription: {
      type: String,
      required: true
    },
    rebateAmount: {
      type: Number,
      required: true
    }
  },
  
  // Service breakdown
  services: [{
    name: {
      type: String,
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    fee: {
      type: Number,
      required: true
    },
    itemNumber: {
      type: String,
      default: null
    },
    rebateAmount: {
      type: Number,
      default: 0
    },
    medicareClaimable: {
      type: Boolean,
      default: false
    },
    insuranceClaimable: {
      type: Boolean,
      default: false
    }
  }],
  
  // Financial totals
  totalServiceFees: {
    type: Number,
    required: true
  },
  totalMedicareRebates: {
    type: Number,
    required: true
  },
  patientOutOfPocket: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'AUD'
  },
  
  // Clinical information
  clinicalNotes: {
    type: String,
    default: ''
  },
  assessmentDate: {
    type: Date,
    required: true
  },
  
  // PDF and file management
  pdfPath: {
    type: String
  },
  pdfFilename: {
    type: String
  },
  pdfUrl: {
    type: String
  },
  
  // Email tracking
  emailSent: {
    type: Boolean,
    default: false
  },
  emailSentAt: {
    type: Date
  },
  
  // Status tracking
  status: {
    type: String,
    enum: ['draft', 'generated', 'sent', 'archived'],
    default: 'draft'
  },
  
  // Compliance and audit
  issueDate: {
    type: Date,
    default: Date.now
  },
  complianceNote: {
    type: String,
    default: 'This receipt is for Medicare claiming purposes'
  },
  
  // Metadata
  metadata: {
    generatedBy: {
      type: String,
      default: 'system_post_consultation'
    },
    generatedAt: {
      type: Date,
      default: Date.now
    },
    receiptType: {
      type: String,
      default: 'official_service_receipt'
    }
  }
}, {
  timestamps: true
});

// Instance methods
OfficialReceiptSchema.methods.calculateTotals = function() {
  this.totalServiceFees = this.services.reduce((sum, service) => sum + service.fee, 0);
  this.totalMedicareRebates = this.services.reduce((sum, service) => sum + service.rebateAmount, 0);
  this.patientOutOfPocket = this.totalServiceFees - this.totalMedicareRebates;
  return this;
};

OfficialReceiptSchema.methods.generateFilename = function() {
  const currentDate = new Date();
  const monthYear = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  // Include receipt number and timestamp to ensure uniqueness
  const timestamp = Date.now();
  this.pdfFilename = `OfficialReceipt_${this.receiptNumber}_${monthYear.replace(' ', '')}_${timestamp}.pdf`;
  return this.pdfFilename;
};

OfficialReceiptSchema.methods.markAsSent = function() {
  this.emailSent = true;
  this.emailSentAt = new Date();
  this.status = 'sent';
  return this.save();
};

// Static methods
OfficialReceiptSchema.statics.findByPatient = function(patientId) {
  return this.find({ patient: patientId })
    .populate('patient', 'name email')
    .populate('doctorId', 'name')
    .populate('session', 'sessionId status')
    .sort({ serviceDate: -1 });
};

OfficialReceiptSchema.statics.findBySession = function(sessionId) {
  return this.findOne({ session: sessionId })
    .populate('patient', 'name email')
    .populate('doctorId', 'name');
};

OfficialReceiptSchema.statics.generateReceiptNumber = async function() {
  const count = await this.countDocuments();
  return `MED-${(count + 1).toString().padStart(6, '0')}`;
};

// Pre-save middleware
OfficialReceiptSchema.pre('save', function(next) {
  // Calculate totals before saving
  this.calculateTotals();
  
  // Generate filename if not exists
  if (!this.pdfFilename) {
    this.generateFilename();
  }
  
  next();
});

// Indexes for performance
OfficialReceiptSchema.index({ patient: 1, serviceDate: -1 });
OfficialReceiptSchema.index({ session: 1 });
OfficialReceiptSchema.index({ status: 1 });

module.exports = mongoose.model('OfficialReceipt', OfficialReceiptSchema); 