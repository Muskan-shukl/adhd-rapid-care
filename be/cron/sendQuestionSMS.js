const PatientProfile = require('../models/PatientProfile');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const SMSFlowTracker = require('../models/SMSFlowTracker');
const sendSMS = require('../utils/sendSMS');
// const { getMonday } = require('../utils/dateUtils.js');
const { questionTextForStep } = require('../routes/smsWebhook');

module.exports = async function sendWeeklyQuestions() {
  const patients = await PatientProfile.find({ assigned_nurse_id: { $ne: null } }); 

  for (const patient of patients) {
    const newEntry = await WeeklyMonitoring.create({
      patientId: patient.user,
      // weekStartDate: getMonday(new Date()),
      weekStartDate: new Date(),
    });

    await SMSFlowTracker.create({
      patientId: patient.user,
      weeklyMonitoringId: newEntry._id,
      currentStep: 1,
    });

    console.log(`Sending SMS to ${patient.phone} for ${patient.name}`);

    await sendSMS(patient.phone, `Hi ${patient.name || ''}! Let's begin your weekly ADHD check-in. ${questionTextForStep(1)}`);
  }
};
