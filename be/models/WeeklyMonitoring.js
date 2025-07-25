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
  currentQuestion: {
    type: String,
    enum: ['start', 'symptom', 'mood', 'focus', 'sleep', 'appetite', 'productivity', 'adherence', 'sideEffects', 'concerns'],
    default: 'start'
  },
  lastError: {
    type: String
  },
  // Survey responses
  symptom: {
    type: Number,
    min: 1,
    max: 10
  },
  mood: {
    type: Number,
    min: 1,
    max: 10
  },
  focus: {
    type: Number,
    min: 1,
    max: 10
  },
  sleep: {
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
  adherence: {
    type: String,
    enum: ['yes every day', 'most days', 'some days', 'rarely', 'not applicable']
  },
  sideEffects: {
    type: String
  },
  concerns: {
    type: String
  },
  // Reminder tracking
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
