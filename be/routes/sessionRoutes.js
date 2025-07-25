const express = require('express');
const router = express.Router();
const { 
    getSessions, 
    getSessionById, 
    getSessionOverview,
    getTodaySchedule,
    updateSessionStatus,
    getDoctorCalendarSessions,
    getSessionsByDoctorId,
    completeConsultation,
    getAiAnalysis,
} = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

const { runMonthlyAssessment } = require('../cron/montlyAssessment');

// Protected session routes (authentication required)
// Specific routes must come before parameterized routes
router.get('/overview', protect, getSessionOverview);
router.get('/today', protect, getTodaySchedule);
router.get('/calendar', protect, getDoctorCalendarSessions);
// Add this route before parameterized routes
router.get('/doctor/:doctorId', protect, getSessionsByDoctorId);
// Parameterized routes must come after specific routes
router.get('/', protect, getSessions);
router.get('/:id', protect, getSessionById);
router.patch('/:id/status', protect, updateSessionStatus);
router.post('/:sessionId/complete', protect, completeConsultation);
router.get('/:sessionId/ai-analysis', getAiAnalysis);
router.post('/trigger-ai-cron', runMonthlyAssessment);        
module.exports = router; 