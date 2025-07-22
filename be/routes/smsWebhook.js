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
  const body = req.body.Body?.trim();

  const patient = await PatientProfile.findOne({ phone: from });
  if (!patient) return res.send('<Response><Message>Patient not found.</Message></Response>');

  const tracker = await SMSFlowTracker.findOne({ patientId: patient.user });
  if (!tracker) return res.send('<Response><Message>No active session found.</Message></Response>');

  const step = tracker.currentStep;
  const { field, type } = questions[step - 1];

  const weekly = await WeeklyMonitoring.findById(tracker.weeklyMonitoringId);
  console.log('weekly', weekly)
  if (!weekly) return res.send('<Response><Message>Monitoring entry not found.</Message></Response>');

  // Save response
  if (type === 'number') weekly[field] = parseInt(body);
  else weekly[field] = body;

  console.log(`📥 Saving response: field=${field}, value=${body}`);


  try {
    await weekly.save();
    console.log('✅ WeeklyMonitoring updated successfully');
  } catch (error) {
    console.error('❌ Error saving WeeklyMonitoring:', error.message);
  }

  // Proceed to next
  if (step === 9) {
    await tracker.deleteOne();
    weekly.completedAt = new Date();
    await weekly.save();
    return res.send('<Response><Message>✅ Thanks! Your weekly check-in is complete.</Message></Response>');
  } else {
    tracker.currentStep += 1;
    await tracker.save();
    const nextQuestion = questionTextForStep(tracker.currentStep);
    return res.send(`<Response><Message>${nextQuestion}</Message></Response>`);
  }
});


function questionTextForStep(step) {
  const prompts = [
    "How well have your ADHD symptoms been managed this week? (1-10)",
    "How would you rate your mood this week? (1-10)",
    "How well have you been able to focus and concentrate? (1-10)",
    "How would you rate your sleep quality this week? (1-10)",
    "How has your appetite been this week? (1-10)",
    "How productive have you felt this week? (1-10)",
    "Have you taken your ADHD medication as prescribed? (Yes every day / Most days / Some days / Rarely / Not applicable)",
    "Any medication side effects or concerns? (Reply or type 'None')",
    "Any other concerns or questions? (Reply or type 'None')"
  ];
  return prompts[step - 1];
}

module.exports = {
  router,
  questionTextForStep,
};
