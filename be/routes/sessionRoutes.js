const express = require('express');
const router = express.Router();
const { 
    getSessions, 
    getSessionById, 
    getSessionStats 
} = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

// Protected session routes (authentication required)
router.get('/', protect, getSessions);
router.get('/stats', protect, getSessionStats);
router.get('/:id', protect, getSessionById);

module.exports = router; 