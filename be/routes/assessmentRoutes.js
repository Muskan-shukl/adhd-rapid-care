const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createOrUpdateAssessment,
    getAssessmentsForDoctor
} = require('../controllers/assessmentController');

router.post('/', protect, createOrUpdateAssessment);
router.get('/doctor/:doctorId', protect, getAssessmentsForDoctor);

module.exports = router; 