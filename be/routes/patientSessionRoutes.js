const express = require('express');
const router = express.Router();
const { 
    getSessionById
} = require('../controllers/sessionController');
const { protect } = require('../middlewares/authMiddleware');

// Patient session routes (authentication required)
// Patients can only view their own sessions by ID
router.get('/:id', protect, getSessionById);

module.exports = router; 