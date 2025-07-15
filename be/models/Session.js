 const mongoose = require('mongoose');
 
 const SessionSchema = new mongoose.Schema({
   doctorId: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User',
     required: true
   },
   patientId: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User',
     required: true
   },
   date: {
     type: String,
     required: true
   },
   startTime: {
     type: String,
     required: true
   },
   endTime: {
     type: String,
     required: true
   },
   status: {
     type: String,
     enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
     default: 'scheduled'
   },
   type: {
     type: String,
     enum: ['initial_consultation', 'follow_up', 'assessment', 'medication_review', 'consultation'],
     default: 'consultation'
   },
   duration: {
     type: Number,
     required: true
   },
   zoomJoinUrl: {
     type: String
   },
   zoomStartUrl: {
     type: String
   },
   zoomMeetingId: {
     type: String
   },
   // Link to GP referral (required for booking)
   referral: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'Referral'
  },
  
  // Consultation completion data (Stage 3.1)
  completionForm: {
    consultationDuration: {
      type: Number,
      min: 0,
      max: 120 // Maximum 2 hours
    },
    actualServiceDate: {
      type: Date
    },
    serviceProvided: {
      type: Boolean,
      default: false
    },
    referralConfirmed: {
      type: Boolean,
      default: false
    },
    consultationCompleted: {
      type: Boolean,
      default: false
    },
    clinicalNotes: {
      type: String,
      maxlength: 2000
    },
    completedAt: {
      type: Date
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Medicare receipt generation tracking
  medicareReceiptGenerated: {
    type: Boolean,
    default: false
  },
  medicareReceiptId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Receipt'
  },
  
  // Receipt issued tracking (Stage 4.2)
  receiptIssued: {
    type: Boolean,
    default: false
  },
  receiptIssuedAt: {
    type: Date
   }
 }, { 
   timestamps: true 
 });
 
 // Indexes for better query performance
 SessionSchema.index({ doctorId: 1, date: 1 });
 SessionSchema.index({ patientId: 1, date: 1 });
 SessionSchema.index({ status: 1 });
 SessionSchema.index({ type: 1 });
 SessionSchema.index({ date: 1 });
 
 module.exports = mongoose.model('Session', SessionSchema); 