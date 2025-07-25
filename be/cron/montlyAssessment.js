const NurseSession = require('../models/NurseSession');
const PatientProfile = require('../models/PatientProfile');
const sendMail = require('../utils/mailer');

// cron.schedule('0 2 * * *', async () => {
exports.runMonthlyAssessment = async () => {
    
  
    try {
        const sessions = await NurseSession.find({
            sessionType: 'monthly_checkin',
            status: 'scheduled',
            scheduledAt: {
              $gte: new Date(Date.now() + 23 * 60 * 60 * 1000), // 23–30 hours from now
              $lte: new Date(Date.now() + 30 * 60 * 60 * 1000)
            }
          });
          console.log('sessions.length',sessions.length);

        for (const session of sessions) {
            const patientId = session.patientId;
            const patient = await PatientProfile.findById(patientId);

            console.log('patient.email:', patient.email)

            if (patient && patient.email) {
              await sendMail(
                patient.email,
                'Kindly Fill Your Monthly Assessment',
                `Dear ${patient.name || 'Patient'},\n\nHere is your monthly assessment link please click on it and fill the assessment.\nHere is link ${process.env.FRONTEND_URL}/monthly-assessment/${session._id}\n\nBest regards,\nYour Clinic`,
              );
              session.sendMail = true;
              await session.save();

            }
        }
        console.log('sent monthly assessment url')
    } catch (err) {
      console.error('[AI Cron] Error running AI analysis:', err.message);
    }
  }