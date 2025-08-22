const express = require('express');
const router = express.Router();

const { protect } = require('../middlewares/authMiddleware');
const {
    createMonthlyAssessment,
    getMonthlyAssessmentById,
    getPatientMonthlyAssessments,
    getMonthlyAssessmentBySessionId
} = require('../controllers/monthlyAssessmentController');

// Create monthly assessment
router.post('/:sessionId', createMonthlyAssessment);

// Get monthly assessment by session ID
router.get('/session/:sessionId', protect, getMonthlyAssessmentBySessionId);

// Get monthly assessment by ID
router.get('/:id', protect, getMonthlyAssessmentById);

// Get patient's monthly assessments
router.get('/patient/:patientId', protect, getPatientMonthlyAssessments);

module.exports = router; 