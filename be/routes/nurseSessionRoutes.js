const express = require('express');
const router = express.Router();
const nurseSessionController = require('../controllers/nurseSessionController');
const { protect } = require('../middlewares/authMiddleware');

// All routes require authentication
router.use(protect);

// POST /api/nurse-sessions - Book a new nurse session
router.post('/', nurseSessionController.bookNurseSession);

// GET /api/nurse-sessions/patient/:patientId - Get sessions for a patient
router.get('/patient/:patientId', nurseSessionController.getPatientNurseSessions);

// GET /api/nurse-sessions/nurse/:nurseId - Get schedule for a nurse
router.get('/nurse/:nurseId', nurseSessionController.getNurseSchedule);

// GET /api/nurse-sessions/nurse/:nurseId/dashboard - Get dashboard stats for nurse
router.get('/nurse/:nurseId/dashboard', nurseSessionController.getNurseDashboardStats);

// GET /api/nurse-sessions/:sessionId - Get specific session details
router.get('/:sessionId', nurseSessionController.getNurseSessionById);

// PUT /api/nurse-sessions/:sessionId/complete - Complete a nurse session
router.put('/:sessionId/complete', nurseSessionController.completeNurseSession);

// PATCH /api/nurse-sessions/:sessionId/status - Update session status
router.patch('/:sessionId/status', nurseSessionController.updateSessionStatus);

module.exports = router; 