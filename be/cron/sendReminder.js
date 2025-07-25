const PatientProfile = require('../models/PatientProfile');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const SMSFlowTracker = require('../models/SMSFlowTracker');
const sendSMS = require('../utils/sendSMS');

module.exports = async function sendReminder() {
  console.log('Sending reminder')
  const trackers = await SMSFlowTracker.find();

  for (const tracker of trackers) {

    const hoursSinceStart = (Date.now() - new Date(tracker.createdAt)) / (1000 * 60);
    console.log('hoursSinceStart', hoursSinceStart)

    //const hoursSinceStart = (Date.now() - new Date(tracker.createdAt)) / (1000 * 60 * 60);
    const patient = await PatientProfile.findById(tracker.patientId);

    if (!patient) continue;

    // Reminder 1 after 24 hrs
    if (hoursSinceStart >= 2 && tracker.reminderCount === 0) {
      console.log('Sending reminder 1')
      await sendSMS(patient.phone, "Please complete your weekly ADHD check-in. Reply to continue where you left off.");
      tracker.reminderCount = 1;
      await tracker.save();
      continue;
    }

    // Reminder 2 after 48 hrs
    if (hoursSinceStart >= 4 && tracker.reminderCount === 1) {
      console.log('Sending reminder 2')
      await sendSMS(patient.phone, "Your weekly ADHD check-in is still pending. Please reply to finish it.");
      tracker.reminderCount = 2;
      await tracker.save();
      continue;
    }

    // After 72 hrs → mark incomplete and flag
    if (hoursSinceStart >= 6 && !tracker.flagged) {
      const weekly = await WeeklyMonitoring.findById(tracker.weeklyMonitoringId);
      if (weekly) {
        weekly.status = 'incomplete';
        weekly.completedAt = new Date();
        await weekly.save();
      }
      tracker.flagged = true;
      await tracker.save();

      console.log(`🚩 Check-in flagged for nurse review (patient: ${tracker.patientId})`);
    }
  }
};