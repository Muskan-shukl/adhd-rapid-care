const express = require('express');
const router = express.Router();
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const SMSFlowTracker = require('../models/SMSFlowTracker');
const sendSMS = require('../utils/sendSMS');
const PatientProfile = require('../models/PatientProfile');

const questions = [
  { field: 'symptom', type: 'number' },
  { field: 'mood', type: 'number' },
  { field: 'focus', type: 'number' },
  { field: 'sleep', type: 'number' },
  { field: 'appetite', type: 'number' },
  { field: 'productivity', type: 'number' },
  { field: 'adherence', type: 'text' },
  { field: 'sideEffects', type: 'text' },
  { field: 'concerns', type: 'text' },
];

router.post('/reply', async (req, res) => {
  console.log('🔄 Received SMS reply:', req.body);
  const from = req.body.From;
  const body = req.body.Body;

  const patient = await PatientProfile.findOne({ phone: from });
  if (!patient) return res.send('<Response><Message>Patient not found.</Message></Response>');

  const tracker = await SMSFlowTracker.findOne({ patientId: patient._id });
  if (!tracker) return res.send('<Response><Message>No active session found.</Message></Response>');

  const weekly = await WeeklyMonitoring.findById(tracker.weeklyMonitoringId);
  console.log('weekly', weekly)
  if (!weekly) return res.send('<Response><Message>Weekly record not found.</Message></Response>');

  const numbers = body.split(',').map(n => parseInt(n.trim()));
  if (numbers.length !== 4 || numbers.some(n => isNaN(n) || n < 1 || n > 10)) {
    return res.send('<Response><Message>❗Please reply with 4 numbers between 1 and 10, separated by commas. Example: 7,5,8,6</Message></Response>');
  }

  switch (weekly.questionSet) {
    case 1:
      weekly.symptom = numbers[0];
      weekly.focus = numbers[1];
      weekly.routines = numbers[2];
      weekly.sleep = numbers[3];
      break;
    case 2:
      weekly.mood = numbers[0];
      weekly.stress = numbers[1];
      weekly.workStudy = numbers[2];
      weekly.appetite = numbers[3];
      break;
    case 3:
      weekly.productivity = numbers[0];
      weekly.relationships = numbers[1];
      weekly.dailyTasks = numbers[2];
      weekly.impulsivity = numbers[3];
      break;
    case 4:
      weekly.medicationEffectiveness = numbers[0];
      weekly.physicalActivity = numbers[1];
      weekly.organization = numbers[2];
      weekly.progress = numbers[3];
      break;
  }

  try {
    weekly.completedAt = new Date();
    await weekly.save();
    // await tracker.deleteOne();
    return res.send('<Response><Message>✅ Thanks! Your weekly check-in is complete.</Message></Response>');
  } catch (error) {
    console.error('❌ Error saving WeeklyMonitoring:', error.message);
  }
});

module.exports = {
  router,
};
