const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createOrUpdateAssessment,
    getAssessmentsForDoctor
} = require('../controllers/assessmentController');

router.post('/', createOrUpdateAssessment);
router.get('/doctor/:doctorId', getAssessmentsForDoctor);

module.exports = router; 