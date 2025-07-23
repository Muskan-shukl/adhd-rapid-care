const mongoose = require('mongoose');

const SMSFlowTrackerSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  currentStep: { type: Number, default: 1 }, // from 1 to 9
  weeklyMonitoringId: { type: mongoose.Schema.Types.ObjectId, ref: 'WeeklyMonitoring' },
});

module.exports = mongoose.model('SMSFlowTracker', SMSFlowTrackerSchema);
