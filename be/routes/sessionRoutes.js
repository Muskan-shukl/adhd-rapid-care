const express = require('express');
const router = express.Router();
const { 
    getSessions, 
    getSessionById, 
    getSessionOverview,
    getTodaySchedule,
    updateSessionStatus,
    getDoctorCalendarSessions
} = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

// Protected session routes (authentication required)
// Specific routes must come before parameterized routes
router.get('/overview', protect, getSessionOverview);
router.get('/today', protect, getTodaySchedule);
router.get('/calendar', protect, getDoctorCalendarSessions);

// Parameterized routes must come after specific routes
router.get('/', protect, getSessions);
router.get('/:id', protect, getSessionById);
router.patch('/:id/status', protect, updateSessionStatus);

module.exports = router; 