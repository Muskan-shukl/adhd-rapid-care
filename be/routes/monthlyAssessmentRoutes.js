const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createMonthlyAssessment,
    getMonthlyAssessmentById,
    getPatientMonthlyAssessments
} = require('../controllers/monthlyAssessmentController');

// Create monthly assessment
router.post('/:sessionId', createMonthlyAssessment);

// Get monthly assessment by ID
router.get('/:id', protect, getMonthlyAssessmentById);

// Get patient's monthly assessments
router.get('/patient/:patientId', protect, getPatientMonthlyAssessments);

module.exports = router; 