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
    const now = new Date();
    console.log('Current time:', now.toLocaleString());
    
    // Find all scheduled and missed sessions
    const sessions = await NurseSession.find({ 
      status: { $in: ['scheduled', 'missed'] }
    });

    console.log(`Found ${sessions.length} sessions to check`);

    let missedCount = 0;
    let reactivatedCount = 0;

    for (const session of sessions) {
      try {
        // Parse session end time
        const sessionDate = new Date(session.date);
        const [time, period] = session.endTime.split(' '); // Split "1:00 PM" into ["1:00", "PM"]
        const [hours, minutes] = time.split(':'); // Split "1:00" into ["1", "00"]
        let sessionHours = parseInt(hours);

        // Convert to 24-hour format
        if (period.toUpperCase() === 'PM' && sessionHours !== 12) {
          sessionHours += 12;
        } else if (period.toUpperCase() === 'AM' && sessionHours === 12) {
          sessionHours = 0;
        }

        // Set the exact end time
        sessionDate.setHours(sessionHours, parseInt(minutes), 0, 0);
        
        console.log('\nChecking session:', {
          id: session._id,
          date: session.date,
          endTime: session.endTime,
          parsedEndTime: sessionDate.toLocaleString(),
          currentTime: now.toLocaleString(),
          currentStatus: session.status
        });

        // Add a 2-minute grace period
        const graceEndTime = new Date(sessionDate.getTime() + 2 * 60000);
        
        if (session.status === 'scheduled') {
          // If session end time (plus grace period) has passed
          if (graceEndTime < now) {
            console.log(`✏️ Marking session ${session._id} as missed (ended at ${session.endTime})`);
            const updatedSession = await NurseSession.findByIdAndUpdate(
              session._id, 
              { 
                status: 'missed',
                updatedAt: new Date()
              },
              { new: true }
            );
            console.log('✅ Session marked as missed:', {
              id: updatedSession._id,
              newStatus: updatedSession.status,
              updatedAt: updatedSession.updatedAt
            });
            missedCount++;
          } else {
            console.log('⏳ Scheduled session has not ended yet');
          }
        } else if (session.status === 'missed') {
          // If session end time is in the future (was rescheduled)
          if (graceEndTime > now) {
            console.log(`✏️ Reactivating missed session ${session._id} (new end time: ${session.endTime})`);
            const updatedSession = await NurseSession.findByIdAndUpdate(
              session._id, 
              { 
                status: 'scheduled',
                updatedAt: new Date()
              },
              { new: true }
            );
            console.log('✅ Session reactivated:', {
              id: updatedSession._id,
              newStatus: updatedSession.status,
              updatedAt: updatedSession.updatedAt
            });
            reactivatedCount++;
          } else {
            console.log('⏳ Missed session time still in past, keeping missed status');
          }
        }
      } catch (sessionError) {
        console.error(`❌ Error processing session ${session._id}:`, sessionError);
      }
    }

    console.log('\n=== SUMMARY ===');
    console.log(`✅ Updated ${missedCount} sessions to missed`);
    console.log(`✅ Reactivated ${reactivatedCount} missed sessions`);
    console.log(`Total sessions checked: ${sessions.length}`);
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

  // Check for missed sessions every minute
  cron.schedule('* * * * *', checkMissedSessions);
};

module.exports = {
  scheduleCronJobs
}; 