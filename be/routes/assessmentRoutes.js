const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createOrUpdateAssessment,
    getAssessmentsForDoctor,
    getAssessmentById,
    getAssessmentsByPatientId
} = require('../controllers/assessmentController');

router.post('/', protect, createOrUpdateAssessment);
router.get('/doctor/:doctorId', protect, getAssessmentsForDoctor);
router.get('/patient/:patientId', protect, getAssessmentsByPatientId);
router.get('/:assessmentId', protect, getAssessmentById);

module.exports = router; 