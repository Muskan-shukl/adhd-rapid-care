const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { getAssessmentsByDoctorId } = require('../controllers/doctorAssessmentController');

router.get('/:doctorId/assessments', protect, getAssessmentsByDoctorId);

module.exports = router; 