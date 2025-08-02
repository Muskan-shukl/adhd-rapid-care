const cron = require('node-cron');
const moment = require('moment-timezone');
const User = require('../models/user');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const twilioService = require('./twilioService');
const NurseSession = require('../models/NurseSession');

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

// Check for missed sessions
const checkMissedSessions = async () => {
  try {
    console.log('\n=== 🔍 CHECKING FOR MISSED SESSIONS ===');
    console.log('Current time:', new Date().toLocaleString());
    
    const now = new Date();
    
    // Find all scheduled sessions that have passed their end time
    const scheduledSessions = await NurseSession.find({ 
      status: 'scheduled',
      date: { $lte: now } // Date is today or in the past
    });

    console.log(`Found ${scheduledSessions.length} scheduled sessions to check`);

    let missedCount = 0;
    for (const session of scheduledSessions) {
      console.log('\nChecking session:', {
        id: session._id,
        date: session.date,
        endTime: session.endTime,
        currentStatus: session.status
      });

      const sessionDate = new Date(session.date);
      const [time, period] = session.endTime.split(' '); // Split "1:00 PM" into ["1:00", "PM"]
      const [hours, minutes] = time.split(':'); // Split "1:00" into ["1", "00"]
      let sessionHours = parseInt(hours);

      // Convert to 24-hour format
      if (period === 'PM' && sessionHours !== 12) {
        sessionHours += 12;
      } else if (period === 'AM' && sessionHours === 12) {
        sessionHours = 0;
      }

      sessionDate.setHours(sessionHours, parseInt(minutes), 0, 0);
      
      console.log('Session end time:', sessionDate.toLocaleString());
      console.log('Current time:', now.toLocaleString());
      console.log('Has session ended?', sessionDate < now);

      // If session end time has passed
      if (sessionDate < now) {
        console.log(`✏️ Marking session ${session._id} as missed (ended at ${session.endTime})`);
        try {
          const updatedSession = await NurseSession.findByIdAndUpdate(
            session._id, 
            { 
              status: 'missed',
              updatedAt: new Date()
            },
            { new: true } // Return the updated document
          );
          console.log('✅ Session updated successfully:', {
            id: updatedSession._id,
            newStatus: updatedSession.status
          });
          missedCount++;
        } catch (updateError) {
          console.error('❌ Failed to update session:', updateError);
        }
      } else {
        console.log('⏳ Session has not ended yet');
      }
    }

    console.log('\n=== SUMMARY ===');
    console.log(`✅ Updated ${missedCount} missed sessions out of ${scheduledSessions.length} checked`);
    console.log('================\n');
  } catch (error) {
    console.error('❌ Error in missed sessions check:', error);
  }
};

// Schedule cron jobs
const scheduleCronJobs = () => {
  // Run every minute to handle different timezones
  cron.schedule('* * * * *', startWeeklyMonitoring);
  
  // Run every hour for reminders
  cron.schedule('0 * * * *', checkReminders);

  // Check for missed sessions every 5 minutes
  cron.schedule('*/1 * * * *', checkMissedSessions);
};

module.exports = {
  scheduleCronJobs
}; 