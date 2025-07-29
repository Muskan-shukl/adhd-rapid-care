const mongoose = require('mongoose');

const WeeklyMonitoringSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PatientProfile',
    required: true,
  },
  weekStartDate: {
    type: Date,
    required: true
  },
  smsSentAt: {
    type: Date,
    // required: true
  },
  completedAt: {
    type: Date
  },
  responseTimeMinutes: {
    type: Number
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'incomplete', 'error'],
    default: 'pending'
  },
  flaggedForNurse: {
    type: Boolean,
    default: false
  },
  // Survey responses
  symptom: {
    type: Number,
    min: 1,
    max: 10
  },
  focus: {
    type: Number,
    min: 1,
    max: 10
  },
  routines: {
    type: Number,
    min: 1,
    max: 10
  },
  sleep: {
    type: Number,
    min: 1,
    max: 10
  },
  mood: {
    type: Number,
    min: 1,
    max: 10
  },
  stress: {
    type: Number,
    min: 1,
    max: 10
  },
  workStudy: {
    type: Number,
    min: 1,
    max: 10
  },
  appetite: {
    type: Number,
    min: 1,
    max: 10
  },
  productivity: {
    type: Number,
    min: 1,
    max: 10
  },
  relationships: {
    type: Number,
    min: 1,
    max: 10
  },
  dailyTasks: {
    type: Number,
    min: 1,
    max: 10
  },
  impulsivity: {
    type: Number,
    min: 1,
    max: 10
  },
  medicationEffectiveness: {  
    type: Number,
    min: 1,
    max: 10
  },
  physicalActivity: {
    type: Number,
    min: 1,
    max: 10
  },
  organization: {
    type: Number,
    min: 1,
    max: 10
  },
  progress: {
    type: Number,
    min: 1,
    max: 10
  },

  questionSet: {
    type: Number,
    enum: [1, 2, 3, 4],
    required: true
  },

  remindersSent: [{
    sentAt: Date,
    type: {
      type: String,
      enum: ['24h', '48h', '72h']
    }
  }]
}, {
  timestamps: true
});

// Indexes
WeeklyMonitoringSchema.index({ patientId: 1, weekStartDate: 1 });
WeeklyMonitoringSchema.index({ status: 1 });
WeeklyMonitoringSchema.index({ flaggedForNurse: 1 });
WeeklyMonitoringSchema.index({ createdAt: -1 });

module.exports = mongoose.model('WeeklyMonitoring', WeeklyMonitoringSchema);
