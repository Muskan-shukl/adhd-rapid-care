const mongoose = require('mongoose');

const WeeklyMonitoringSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // or 'PatientProfile'
    required: true,
  },

  weekStartDate: {
    type: Date,
    required: true,
  },

  // 1–10 scale metrics
  symptom: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  mood: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  focus: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  sleep: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  appetite: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },
  productivity: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
  },

  // Medication tracking
  adherence: {
    type: String,
    enum: ['yes', 'most_days', 'some_days', 'rarely', 'not_applicable'],
    required: true,
  },
  sideEffects: {
    type: String, // Free-text
  },
  concerns: {
    type: String, // Free-text
  },

  // Metadata
  smsSentAt: {
    type: Date,
  },
  completedAt: {
    type: Date,
  },
  responseTimeMinutes: {
    type: Number,
  },
}, { timestamps: true });

module.exports = mongoose.model('WeeklyMonitoring', WeeklyMonitoringSchema);
