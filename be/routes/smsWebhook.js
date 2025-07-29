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

  const step = tracker.currentStep;
  const { field, type } = questions[step - 1];

  const weekly = await WeeklyMonitoring.findById(tracker.weeklyMonitoringId);
  console.log('weekly', weekly)
  if (!weekly) return res.send('<Response><Message>Monitoring entry not found.</Message></Response>');

  // Save response
  // if (type === 'number') weekly[field] = parseInt(body);
  // else weekly[field] = body;

  if (type === 'number') {
    const parsed = parseInt(body);
    if (isNaN(parsed) || parsed < 1 || parsed > 10) {
      return res.send(`<Response><Message>Please reply with a number between 1 and 10.</Message></Response>`);
    }
    weekly[field] = parsed;
  } else if (field === 'adherence') {
    const validOptions = [
      'yes every day',
      'most days',
      'some days',
      'rarely',
      'not applicable'
    ];
    const input = String(body || '').trim().toLowerCase(); // safe convert

    // Handle if patient replies with a number by mistake
    if (!isNaN(input)) {
      return res.send(`<Response><Message>Please reply with text: yes every day, most days, some days, rarely, or not applicable — not a number.</Message></Response>`);
    }

    // Validate text input
    if (!validOptions.includes(input)) {
      return res.send(`<Response><Message>Invalid response. Please reply with one of the following: yes every day, most days, some days, rarely, not applicable.</Message></Response>`);
    }
    weekly[field] = input;
  } else {
    // sideEffects or concerns (free text)
    weekly[field] = body === '' ? 'None' : body;
  }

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
    "How are your ADHD symptoms overall?\n(1=very difficult, 10=very well managed)",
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
