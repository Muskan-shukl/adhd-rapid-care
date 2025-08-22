const NurseSession = require('../models/NurseSession');
const PatientProfile = require('../models/PatientProfile');
const sendMail = require('../utils/mailer');
const sendSMS = require('../utils/sendSMS');

// cron.schedule('0 2 * * *', async () => {
exports.runMonthlyAssessment = async () => {
  try {
    const sessions = await NurseSession.find({
            status: 'scheduled',
            scheduledAt: {
              $gte: new Date(Date.now() + 23 * 60 * 60 * 1000),
              $lte: new Date(Date.now() + 30 * 60 * 60 * 1000)
                  },
             $or: [
                { isAssementAttend: false },
                { attendExpiresAt: { $ne: null, $lte: now } }
              ]
      });

    

    console.log('sessions.length',sessions.length);

    for (const session of sessions) {
      const patientId = session.patientId;
      const patient = await PatientProfile.findById(patientId);
      console.log('patient.email:', patient.email)
      const SessionUpdates = {};


      if (patient && patient.email) {
        try {
          const firstName = patient.name.split(" ")[0];
          const capitalizedFirstName =
            firstName.charAt(0).toUpperCase() +
            firstName.slice(1).toLowerCase();

          await sendMail(
            patient.email,
            "Your ADHD Rapid Care check-in is ready",
            `Your ADHD Rapid Care check-in is ready. Takes 2–3 min. Tap to begin:
            ${process.env.FRONTEND_URL}/monthly-assessment/${session._id}`
          );

          console.log('✅ Email sent successfully');
          SessionUpdates.sendMail = true
        } catch (emailError) {
                    console.error('❌ Failed to send email:', emailError.message);
        }
      } else {
        console.log('⚠️ No email found for patient');
      }


      // Check if patient exists and has a phone number
      if (patient && patient.phone) {
        try {
          // Extract patient's first name and capitalize it properly
          const firstName = patient.name.split(" ")[0];
          const capitalizedFirstName =
            firstName.charAt(0).toUpperCase() +
            firstName.slice(1).toLowerCase();

  
          await sendSMS(
            patient.phone,
            `Your ADHD Rapid Care check-in is ready. Takes 2–3 min. Tap to begin:
            ${process.env.FRONTEND_URL}/monthly-assessment/${session._id}`
          );
           
          console.log('✅ Message sent successfully');

          SessionUpdates.sendSms = true;
        } catch (emailError) {
          // Handle failure in sending the message
          console.error('❌ Failed to send sms:', emailError.message);
        }
      } else {
        // Patient record does not have a valid email
        console.log('⚠️ No email found for patient');
      }

      SessionUpdates.isAssementAttend = false
      SessionUpdates.attendExpiresAt = new Date(Date.now() + 5 * 60 * 60 * 1000);
      Object.assign(session, SessionUpdates);
      console.log({SessionUpdates})
      await session.save();
    }
  } catch (error) {
        console.error('❌ Error in monthly assessment:', error);
  }
};


