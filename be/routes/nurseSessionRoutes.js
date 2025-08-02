const express = require('express');
const router = express.Router();
const nurseSessionController = require('../controllers/nurseSessionController');
const { protect } = require('../middlewares/authMiddleware');
const {
    bookNurseSession,
    getPatientNurseSessions,
    getNurseSchedule,
    completeNurseSession,
    updateSessionStatus,
    getNurseSessionById,
    getNurseDashboardStats,
    getRecentNurseSessions,
    updateSessionTimeSlot,
    getNurseAssignedPatients,
  submitSessionFeedback
} = require('../controllers/nurseSessionController');

// Base route: /api/nurse-sessions

// Book a new nurse session
router.post('/', protect, bookNurseSession);

// Get nurse sessions for a patient
router.get('/patient/:patientId', protect, getPatientNurseSessions);

// Get nurse schedule
router.get('/nurse/:nurseId', protect, getNurseSchedule);

// Get recent nurse sessions with limit
router.get('/nurse/:nurseId/recent', protect, getRecentNurseSessions);

// Get nurse dashboard stats
router.get('/nurse/:nurseId/dashboard', protect, getNurseDashboardStats);

// Get nurse's assigned patients
router.get('/nurse/:nurseId/patients', protect, getNurseAssignedPatients);

// Add session notes
router.post('/:sessionId/notes', protect, nurseSessionController.addSessionNotes);

// Get session by ID
router.get('/:id', protect, getNurseSessionById);

// Complete a nurse session
router.post('/:sessionId/complete', protect, completeNurseSession);

// Update session status
router.patch('/:sessionId/status', protect, updateSessionStatus);

// Update session time slot
router.put('/:sessionId/time-slot', protect, updateSessionTimeSlot);
// Submit session feedback
router.post('/:sessionId/feedback', protect, submitSessionFeedback);

module.exports = router; 