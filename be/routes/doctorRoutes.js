const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {getPatientsForDoctor, getAssessmentsByDoctorId, getPrescriptionsByDoctorId, createPrescription } = require('../controllers/doctorController');

router.get('/patient/:doctorId', protect, getPatientsForDoctor);
router.get('/:doctorId/assessments', protect, getAssessmentsByDoctorId);
router.get('/:doctorId/prescriptions', protect, getPrescriptionsByDoctorId);
router.post('/:doctorId/prescriptions', protect, createPrescription);

module.exports = router; 