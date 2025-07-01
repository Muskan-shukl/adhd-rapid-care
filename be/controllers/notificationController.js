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
    const patientId = patientProfile._id;
    const notifications = [];

    // 1. Upcoming appointment
    const session = await Session.findOne({ patientId, date: { $gte: new Date() } }).sort({ date: 1 });
    if (session) {
      notifications.push({
        type: 'appointment',
        title: 'Upcoming Appointment',
        message: `Your consultation is on ${session.date.toLocaleString()}`,
        timestamp: session.date,
      });
    }

    // 2. Assessment status
    const assessment = await Assessment.findOne({ patient: patientId }).sort({ createdAt: -1 });
    if (assessment && assessment.status === 'submitted') {
      notifications.push({
        type: 'assessment',
        title: 'Assessment Complete',
        message: 'Your ADHD assessment has been submitted',
        timestamp: assessment.updatedAt || assessment.createdAt,
      });
    }

    // 3. Payment status
    const payment = await Payment.findOne({ patient: patientId, status: 'completed' }).sort({ createdAt: -1 });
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