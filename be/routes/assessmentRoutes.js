const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createAssessment,
    getAssessments,
    getAssessmentById,
    updateAssessment,
    deleteAssessment
} = require('../controllers/assessmentController');

router.post('/', protect, createAssessment);
router.get('/', protect, getAssessments);
router.get('/:id', protect, getAssessmentById);
router.put('/:id', protect, updateAssessment);
router.delete('/:id', protect, deleteAssessment);

module.exports = router; 