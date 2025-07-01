const Session = require('../models/Session');
const Assessment = require('../models/Assessment');
const Payment = require('../models/Payment');
const PatientProfile = require('../models/PatientProfile');
const mongoose = require('mongoose');

exports.getPatientNotifications = async (req, res) => {
  try {
    const userId = req.params.id;
    // Find the patient profile for this user
    const patientProfile = await PatientProfile.findOne({ user: userId });
    if (!patientProfile) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }
    const patientProfileId = patientProfile._id;
    const notifications = [];

    // Today's date in YYYY-MM-DD format
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    // 1. Upcoming appointment (support string and Date types for date)
    const session = await Session.findOne({
      patientId: userId,
      $or: [
        { date: { $gte: todayStr } }, // for string dates
        { date: { $gte: today } }     // for Date objects
      ]
    }).sort({ date: 1 });
    if (session) {
      notifications.push({
        type: 'appointment',
        title: 'Upcoming Appointment',
        message: `Your consultation is on ${session.date} at ${session.startTime}`,
        timestamp: session.createdAt,
      });
    }

    // 2. Assessment status (use patientProfileId)
    const assessment = await Assessment.findOne({ patient: patientProfileId }).sort({ createdAt: -1 });
    if (assessment && assessment.status === 'submitted') {
      notifications.push({
        type: 'assessment',
        title: 'Assessment Complete',
        message: 'Your ADHD assessment has been submitted',
        timestamp: assessment.updatedAt || assessment.createdAt,
      });
    }

    // 3. Payment status (use patientProfileId)
    const payment = await Payment.findOne({ patient: patientProfileId, status: 'completed' }).sort({ createdAt: -1 });
    if (payment) {
      notifications.push({
        type: 'payment',
        title: 'Payment Successful',
        message: 'Your payment for the assessment was processed',
        timestamp: payment.createdAt,
      });
    }

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
}; 