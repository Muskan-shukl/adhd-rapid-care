const PatientProfile = require('../models/PatientProfile');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const SMSFlowTracker = require('../models/SMSFlowTracker');
const sendSMS = require('../utils/sendSMS');

function getQuestionForSet(set, name) {
  const prompts = {
    1: `Hi ${name}, it's your weekly ADHD check-in time! Please rate each area 1-10 this week:\n
1. How are your ADHD symptoms overall? (1=very difficult, 10=very well managed)\n
2. How has your focus and concentration been? (1=very poor, 10=excellent)\n
3. How well have you stuck to your daily routines? (1=not at all, 10=perfectly)\n
4. How has your sleep quality been? (1=very poor, 10=excellent)\n
Reply with 4 numbers, e.g. '7,5,8,6'`,
    2: `Hi ${name}, weekly check-in! Rate each area 1-10:\n
1. How has your mood and energy been? (1=very low, 10=very positive)\n
2. How manageable has your stress level been? (1=overwhelming, 10=very manageable)\n
3. How well are you managing work/study? (1=very difficult, 10=very well)\n
4. How has your appetite been? (1=very poor, 10=excellent)\n
Reply with 4 numbers, e.g. '6,8,4,7'`,
    3: `Hi ${name}, time for your weekly check-in! Rate 1-10:\n
1. How productive have you felt? (1=not productive, 10=very productive)\n
2. How are your relationships going? (1=struggling, 10=going great)\n
3. How well are you managing daily tasks? (1=very difficult, 10=very easy)\n
4. How impulsive have you felt? (1=very impulsive, 10=very controlled)\n
Reply with 4 numbers, e.g. '5,9,7,6'`,
    4: `Hi ${name}, final weekly check-in before your session! Rate 1-10:\n
1. How well are your medications working? (1=not helping, 10=working great)\n
2. How has your physical activity been? (1=none at all, 10=very active)\n
3. How organized have you felt? (1=very disorganized, 10=very organized)\n
4. Overall, how are you feeling about your progress? (1=very concerned, 10=very positive)\n
Reply with 4 numbers, e.g. '8,6,7,9'`
  };
  return prompts[set] || prompts[1];
}

module.exports = async function sendWeeklyQuestions() {
  const patients = await PatientProfile.find({ assigned_nurse_id: { $ne: null } });

  console.log('patients', patients)

  for (const patient of patients) {
    try {
      const firstName = patient.name.split(" ")[0];
      const capitalizedFirstName =
        firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();

      const lastSet = patient.lastQuestionSetSent || 0;
      const nextSet = lastSet === 4 ? 1 : lastSet + 1;

      const message = getQuestionForSet(nextSet, capitalizedFirstName);

      const newEntry = await WeeklyMonitoring.create({
        patientId: patient._id,
        weekStartDate: new Date(),
        questionSet: nextSet,
      });

      await SMSFlowTracker.create({
        patientId: patient._id,
        weeklyMonitoringId: newEntry._id,
        currentStep: 1,
      });

      await sendSMS(patient.phone, message);
      console.log(`✅ Sent set ${nextSet} to ${patient.phone}`);

      await PatientProfile.findByIdAndUpdate(patient._id, {
        lastQuestionSetSent: nextSet
      });
    } catch (err) {
      console.error(`❌ Failed to process patient ${patient.name} (${patient.phone}):`, err.message);
      // Continue with next patient
      continue;
    }
  }
};
