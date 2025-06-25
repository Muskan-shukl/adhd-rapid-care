const express = require('express');
const router = express.Router();
const { 
    getSessions, 
    getSessionById, 
    getSessionOverview,
    getTodaySchedule,
    updateSessionStatus
} = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

// Protected session routes (authentication required)
router.get('/overview', protect, getSessionOverview);
router.get('/today', protect, getTodaySchedule);
router.get('/', protect, getSessions);
router.get('/:id', protect, getSessionById);
router.patch('/:id/status', protect, updateSessionStatus);

module.exports = router; 