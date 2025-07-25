const mongoose = require('mongoose');

const SMSFlowTrackerSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  currentStep: { type: Number, default: 1 }, // from 1 to 9
  weeklyMonitoringId: { type: mongoose.Schema.Types.ObjectId, ref: 'WeeklyMonitoring' },
  reminderCount: { type: Number, default: 0 }, // 0, 1, or 2
  flagged: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('SMSFlowTracker', SMSFlowTrackerSchema);
