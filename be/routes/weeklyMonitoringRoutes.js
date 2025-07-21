const express = require('express');
const router = express.Router();
const weeklyMonitoringController = require('../controllers/weeklyMonitoringController');
const { protect } = require('../middlewares/authMiddleware');

// Public webhook route for Twilio
router.post('/webhook', weeklyMonitoringController.handleSmsWebhook);

// Protected routes
router.use(protect);

// Start weekly monitoring -
router.post('/start',  weeklyMonitoringController.startWeeklyMonitoring);

// Get monitoring for specific patient -
router.get('/patient/:patientId',  weeklyMonitoringController.getPatientMonitoring);

// Get all monitoring records - Admin only
router.get('/',  weeklyMonitoringController.getAllMonitoring);

// Get analytics - Admin, Doctor, Nurse
router.get('/analytics',  weeklyMonitoringController.getAnalytics);

// Send reminders manually - Admin only
router.post('/reminders',  weeklyMonitoringController.sendReminders);

// Update monitoring status - Admin only
router.patch('/:monitoringId',  weeklyMonitoringController.updateMonitoring);

module.exports = router; 