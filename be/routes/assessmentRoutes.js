const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
    createOrUpdateAssessment
} = require('../controllers/assessmentController');

router.post('/', createOrUpdateAssessment);

module.exports = router; 