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
        try {
          const firstName = patient.name.split(" ")[0];
          const capitalizedFirstName =
            firstName.charAt(0).toUpperCase() +
            firstName.slice(1).toLowerCase();

          await sendMail(
            patient.email,
            "Your session tomorrow - quick check-in needed",
            `Hi ${capitalizedFirstName},

Your monthly session is scheduled for tomorrow at ${session.startTime}.

In order for us to generate the report needed for tomorrow's meeting it is imperative that you log into your account on-line ASAP and complete the short 5 minute questionnaire
:

${process.env.FRONTEND_URL}/monthly-assessment/${session._id}

This takes about 5 minutes and helps us prepare for our chat.

Looking forward to speaking with you tomorrow!

Your Care Team
ADHDRapidCare`
          );
                    console.log('✅ Email sent successfully');

          session.sendMail = true;
          await session.save();
                    console.log('✅ Session marked as emailed');
        } catch (emailError) {
                    console.error('❌ Failed to send email:', emailError.message);
        }
      } else {
                console.log('⚠️ No email found for patient');
      }
    }

        console.log('\n=== EMAIL CHECK COMPLETE ===\n');
  } catch (error) {
        console.error('❌ Error in monthly assessment:', error);
  }
};
