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
    required: true,
    // Format: "h:mm A" (e.g., "9:30 AM")
  },
  endTime: {
    type: String,
    required: true,
    // Format: "h:mm A" (e.g., "9:40 AM")
  },
  scheduledAt: Date,
  sessionType: { 
    type: String,
    enum: ['monthly_checkin', 'weekly_checkin', 'follow_up', 'emergency', 'initial'],
    default: 'monthly_checkin'
  },
  sessionMode: { 
    type: String, 
    enum: ['video', 'phone'], 
    default: 'video' 
  },
  durationMinutes: {
    type: Number,
    default: 10 // Changed from 30 to 10 minutes
  },

  // Zoom Meeting Details
  zoomMeetingId: String,
  zoomJoinUrl: String,
  zoomStartUrl: String,

  // Monthly Assessment Status
  monthlyAssessmentCompleted: {
    type: Boolean,
    default: false
  },
  monthlyAssessmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MonthlyAssessment'
  },

  // AI Integration
  aiAnalysisId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'AIAnalysis' 
  },
  aiReviewed: { 
    type: Boolean, 
    default: false 
  },

  // Session Data
  sessionNotes: String,
  focusAreas: [String],
  recommendationsGiven: [String],
  actionItems: [String],

  // Escalation
  escalationNeeded: {
    type: Boolean,
    default: false
  },
  escalationReason: String,

  // Status
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled', 'missed'],
    default: 'scheduled'
  },
  completedAt: Date,
  sendMail: {
    type: Boolean,
    default: false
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