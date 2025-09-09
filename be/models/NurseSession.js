const mongoose = require('mongoose');

const NurseSessionSchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'PatientProfile', 
    required: true 
  },
  nurseId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  
  // Session scheduling
  date: {
    type: Date,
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
  scheduledAt: Date,
  sessionType: { 
    type: String,
    enum: ['monthly_checkin', 'weekly_checkin', 'follow_up', 'emergency', 'initial'],
    default: 'monthly_checkin'
  },
  
  sessionMode: { 
    type: String, 
    enum: ['video', 'audio', 'chat', 'phone'], 
    default: 'video' 
  },

  durationMinutes: {
    type: Number,
    required: true,
    default: 20
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'missed'],
    default: 'scheduled'
  },
  scheduledAt: {
    type: Date,
    required: true
  },
  zoomMeetingId: String,
  zoomJoinUrl: String,
  zoomStartUrl: String,
  monthlyAssessmentCompleted: {
    type: Boolean,
    default: false
  },
  aiReviewed: {
    type: Boolean,
    default: false
  },
  focusAreas: [{
    type: String
  }],
  recommendationsGiven: [{
    type: String
  }],
  actionItems: [{
    type: String
  }],
  escalationNeeded: {
    type: Boolean,
    default: false
  },
  sendMail: {
    type: Boolean,
    default: false
  },
  sendSms: {
    type: Boolean,
    default: false
  },
  isAssementAttend: {
    type: Boolean
  },
  attendExpiresAt: {
    type: Date,
    default: null
  },
  sessionNotes: {
    content: {
      type: String,
      trim: true,
      default: null
    },
    addedAt: {
      type: Date,
      default: null
    }
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    comment: {
      type: String,
      trim: true,
      default: null
    },
    submittedAt: {
      type: Date,
      default: null
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
NurseSessionSchema.index({ patientId: 1, scheduledAt: 1 });
NurseSessionSchema.index({ nurseId: 1, status: 1 });
NurseSessionSchema.index({ status: 1, scheduledAt: 1 });
NurseSessionSchema.index({ monthlyAssessmentId: 1 }); // Add index for monthly assessment



// Static method to find sessions by patient
NurseSessionSchema.statics.findByPatient = function(patientId) {
  return this.find({ patientId })
    .populate('nurseId', 'name email')
    .sort({ scheduledAt: -1 });
};

// Static method to find sessions by nurse
NurseSessionSchema.statics.findByNurse = function(nurseId) {
  return this.find({ nurseId })
    .populate('patientId', 'name email')
    .sort({ scheduledAt: -1 });
};

// Instance method to complete session
NurseSessionSchema.methods.completeSession = function(sessionData) {
  this.status = 'completed';
  this.completedAt = new Date();
  
  if (sessionData.sessionNotes) this.sessionNotes = sessionData.sessionNotes;
  if (sessionData.focusAreas) this.focusAreas = sessionData.focusAreas;
  if (sessionData.recommendationsGiven) this.recommendationsGiven = sessionData.recommendationsGiven;
  if (sessionData.actionItems) this.actionItems = sessionData.actionItems;
  if (sessionData.escalationNeeded) this.escalationNeeded = sessionData.escalationNeeded;
  if (sessionData.escalationReason) this.escalationReason = sessionData.escalationReason;
  
  return this.save();
};

module.exports = mongoose.model('NurseSession', NurseSessionSchema); 