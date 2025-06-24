const Assessment = require('../models/Assessment');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');

// Create an assessment
exports.createAssessment = async (req, res) => {
    try {
        const assessment = await Assessment.create(req.body);
        res.status(201).json({ success: true, data: assessment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create assessment', error: error.message });
    }
};

// Get all assessments (with optional filters and pagination)
exports.getAssessments = async (req, res) => {
    try {
        const { patient, type, requiresManualReview, page = 1, limit = 10 } = req.query;
        const filter = {};
        if (patient) filter.patient = patient;
        if (type) filter.type = type;
        if (requiresManualReview !== undefined) filter.requiresManualReview = requiresManualReview === 'true';

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Assessment.countDocuments(filter);

        

        const assessments = await Assessment.find(filter)
            .populate('patient')  // Remove field selection first
            .populate('reviewedBy')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        

        res.json({
            success: true,
            data: assessments,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ success: false, message: 'Failed to get assessments', error: error.message });
    }
};

// Get assessment by ID
exports.getAssessmentById = async (req, res) => {
    try {
        const { id } = req.params;
        const assessment = await Assessment.findById(id)
            .populate('patient', 'name email')
            .populate('reviewedBy', 'name email');
        if (!assessment) {
            return res.status(404).json({ success: false, message: 'Assessment not found' });
        }
        res.json({ success: true, data: assessment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to get assessment', error: error.message });
    }
};

// Update assessment
exports.updateAssessment = async (req, res) => {
    try {
        const { id } = req.params;
        const assessment = await Assessment.findByIdAndUpdate(id, req.body, { new: true })
            .populate('patient', 'name email')
            .populate('reviewedBy', 'name email');
        if (!assessment) {
            return res.status(404).json({ success: false, message: 'Assessment not found' });
        }
        res.json({ success: true, data: assessment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update assessment', error: error.message });
    }
};

// Delete assessment
exports.deleteAssessment = async (req, res) => {
    try {
        const { id } = req.params;
        const assessment = await Assessment.findByIdAndDelete(id);
        if (!assessment) {
            return res.status(404).json({ success: false, message: 'Assessment not found' });
        }
        res.json({ success: true, message: 'Assessment deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to delete assessment', error: error.message });
    }
}; 