const PatientProfile = require('../models/PatientProfile');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const SMSFlowTracker = require('../models/SMSFlowTracker');
const sendSMS = require('../utils/sendSMS');
const cron = require('node-cron');
const NurseSession = require('../models/NurseSession');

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

// Check for missed sessions every 5 minutes
cron.schedule('*/5 * * * *', async () => {
    try {
        console.log('\n=== 🔍 CHECKING FOR MISSED SESSIONS ===');
        console.log('Current time:', new Date().toLocaleString());
        
        const now = new Date();
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        
        // Find all scheduled sessions for today and past dates
        const scheduledSessions = await NurseSession.find({ 
            status: 'scheduled',
            date: { $lte: now } // Date is today or in the past
        }).sort({ date: 1, startTime: 1 }); // Sort by date and time

        console.log(`Found ${scheduledSessions.length} scheduled sessions to check`);

        let missedCount = 0;
        for (const session of scheduledSessions) {
            console.log('\nChecking session:', {
                id: session._id,
                date: session.date,
                startTime: session.startTime,
                endTime: session.endTime,
                currentStatus: session.status,
                scheduledAt: session.scheduledAt
            });

            // Convert session date and time to a Date object
            const sessionDate = new Date(session.date);
            const [endTime, period] = session.endTime.split(' '); // Split "1:00 PM" into ["1:00", "PM"]
            const [hours, minutes] = endTime.split(':'); // Split "1:00" into ["1", "00"]
            let sessionHours = parseInt(hours);

            // Convert to 24-hour format
            if (period === 'PM' && sessionHours !== 12) {
                sessionHours += 12;
            } else if (period === 'AM' && sessionHours === 12) {
                sessionHours = 0;
            }

            // Set the session end time
            sessionDate.setHours(sessionHours, parseInt(minutes), 0, 0);
            
            console.log('Session end time:', sessionDate.toLocaleString());
            console.log('Current time:', now.toLocaleString());
            console.log('Has session ended?', sessionDate < now);

            // If session end time has passed
            if (sessionDate < now) {
                console.log(`✏️ Checking session ${session._id} for missed status (ended at ${session.endTime})`);
                try {
                    // Get the latest session data to check if it's been rescheduled
                    const currentSession = await NurseSession.findById(session._id);
                    
                    // Skip if session no longer exists or status has changed
                    if (!currentSession || currentSession.status !== 'scheduled') {
                        console.log('⚠️ Session no longer exists or status has changed, skipping');
                        continue;
                    }

                    // Check if session has been rescheduled
                    const isRescheduled = 
                        currentSession.startTime !== session.startTime ||
                        currentSession.endTime !== session.endTime ||
                        currentSession.date.toISOString() !== session.date.toISOString();

                    if (isRescheduled) {
                        console.log('⚠️ Session has been rescheduled, rechecking with new time');
                        // Convert new session time
                        const newSessionDate = new Date(currentSession.date);
                        const [newEndTime, newPeriod] = currentSession.endTime.split(' ');
                        const [newHours, newMinutes] = newEndTime.split(':');
                        let newSessionHours = parseInt(newHours);

                        if (newPeriod === 'PM' && newSessionHours !== 12) {
                            newSessionHours += 12;
                        } else if (newPeriod === 'AM' && newSessionHours === 12) {
                            newSessionHours = 0;
                        }

                        newSessionDate.setHours(newSessionHours, parseInt(newMinutes), 0, 0);
                        
                        // Only mark as missed if new time has also passed
                        if (newSessionDate < now) {
                            console.log('✏️ New session time has also passed, marking as missed');
                            const updatedSession = await NurseSession.findByIdAndUpdate(
                                session._id,
                                { 
                                    status: 'missed',
                                    updatedAt: new Date()
                                },
                                { new: true }
                            );
                            console.log('✅ Session updated successfully:', {
                                id: updatedSession._id,
                                newStatus: updatedSession.status
                            });
                            missedCount++;
                        } else {
                            console.log('⏳ New session time has not passed yet');
                        }
                    } else {
                        // Session wasn't rescheduled and has passed, mark as missed
                        console.log('✏️ Session not rescheduled and has passed, marking as missed');
                        const updatedSession = await NurseSession.findByIdAndUpdate(
                            session._id,
                            { 
                                status: 'missed',
                                updatedAt: new Date()
                            },
                            { new: true }
                        );
                        console.log('✅ Session updated successfully:', {
                            id: updatedSession._id,
                            newStatus: updatedSession.status
                        });
                        missedCount++;
                    }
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
        console.error('❌ Error in missed sessions cron job:', error);
    }
});