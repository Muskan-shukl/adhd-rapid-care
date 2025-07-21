const cron = require('node-cron');
const moment = require('moment-timezone');
const User = require('../models/user');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const twilioService = require('./twilioService');

// Start weekly monitoring every Monday at 9 AM in each patient's timezone
const startWeeklyMonitoring = async () => {
  try {
    // Get all timezones where it's currently Monday 9 AM
    const now = moment();
    const patients = await User.find({ role: 'patient' });

    for (const patient of patients) {
      try {
        const patientTime = now.tz(patient.timezone || 'UTC');
        
        // Check if it's Monday 9 AM in patient's timezone
        if (patientTime.day() === 1 && patientTime.hour() === 9 && patientTime.minute() === 0) {
          // Check if monitoring already exists for this week
          const weekStart = patientTime.clone().startOf('week');
          const existingMonitoring = await WeeklyMonitoring.findOne({
            patientId: patient._id,
            weekStartDate: {
              $gte: weekStart.toDate(),
              $lt: moment(weekStart).endOf('week').toDate()
            }
          });

          if (!existingMonitoring) {
            await twilioService.startWeeklyMonitoring(patient._id);
            console.log(`Started weekly monitoring for patient ${patient._id} in timezone ${patient.timezone}`);
          }
        }
      } catch (error) {
        console.error(`Error processing patient ${patient._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error in weekly monitoring cron:', error);
  }
};

// Check for reminders every hour
const checkReminders = async () => {
  try {
    const now = moment();
    
    // Find incomplete surveys
    const incompleteSurveys = await WeeklyMonitoring.find({
      completedAt: null,
      smsSentAt: { $exists: true }
    }).populate('patientId');

    for (const survey of incompleteSurveys) {
      try {
        const hoursSinceStart = now.diff(survey.smsSentAt, 'hours');
        
        // Send first reminder at 24h
        if (hoursSinceStart === 24) {
          await twilioService.sendReminder(survey.patientId.phone, survey._id);
          console.log(`Sent 24h reminder for survey ${survey._id}`);
        }
        // Send second reminder at 48h
        else if (hoursSinceStart === 48) {
          await twilioService.sendReminder(survey.patientId.phone, survey._id);
          console.log(`Sent 48h reminder for survey ${survey._id}`);
        }
        // Flag for nurse attention at 72h
        else if (hoursSinceStart >= 72 && !survey.flaggedForNurse) {
          survey.flaggedForNurse = true;
          await survey.save();
          console.log(`Flagged survey ${survey._id} for nurse attention`);
        }
      } catch (error) {
        console.error(`Error processing survey ${survey._id}:`, error);
      }
    }
  } catch (error) {
    console.error('Error in reminders cron:', error);
  }
};

// Schedule cron jobs
const scheduleCronJobs = () => {
  // Run every minute to handle different timezones
  cron.schedule('* * * * *', startWeeklyMonitoring);
  
  // Run every hour for reminders
  cron.schedule('0 * * * *', checkReminders);
};

module.exports = {
  scheduleCronJobs
}; 