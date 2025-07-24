const MonthlyAssessment = require('../models/MonthlyAssessment');
const PatientProfile = require('../models/PatientProfile');
const NurseSession = require('../models/NurseSession')
const mongoose = require('mongoose');

/**
 * Create a new monthly assessment
 * @route POST /api/monthly-assessments/:patientId
 * @access Public - Accessible via SMS link
 */
exports.createMonthlyAssessment = async (req, res) => {
    try {
        const {
            symptomManagement,
            mood,
            focus,
            sleep,
            appetite,
            productivity,
            energy,
            stress,
            medicationAdherence,
            missedDosesPerWeek,
            sideEffectsSeverity,
            sideEffectsDescription,
            medicationEffectiveness,
            workPerformance,
            relationshipImpact,
            dailyActivities,
            biggestChallenges,
            whatHelpsMost,
            goalsNextMonth,
            questionsForNurse
        } = req.body;

        const { sessionId } = req.params;

        // Validate patientId format
        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID format'
            });
        }

        console.log("sessionId", sessionId)

        let session = await NurseSession.findById(sessionId);

        console.log("session", session)

        // First try to find patient profile by user ID
        let patient = await PatientProfile.findById(session.patientId);
        
        // If not found, try to find by patient profile ID directly
        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient profile not found'
            });
        }

        // Create monthly assessment
        const assessment = await MonthlyAssessment.create({
            patientId: patient._id,
            sessionId: sessionId,
            symptomManagement,
            mood,
            focus,
            sleep,
            appetite,
            productivity,
            energy,
            stress,
            medicationAdherence,
            missedDosesPerWeek,
            sideEffectsSeverity,
            sideEffectsDescription,
            medicationEffectiveness,
            workPerformance,
            relationshipImpact,
            dailyActivities,
            biggestChallenges,
            whatHelpsMost,
            goalsNextMonth,
            questionsForNurse,
            status: 'submitted'
        });

        // Populate patient info
        await assessment.populate('patientId', 'name email');

        res.status(201).json({
            success: true,
            message: 'Monthly assessment created successfully',
            assessment
        });

    } catch (error) {
        console.error('Error creating monthly assessment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create monthly assessment',
            error: error.message
        });
    }
};

/**
 * Get monthly assessment by ID
 * @route GET /api/monthly-assessments/:id
 * @access Private
 */
exports.getMonthlyAssessmentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid assessment ID format'
            });
        }

        const assessment = await MonthlyAssessment.findById(id)
            .populate('patientId', 'name email')
            .populate('reviewedBy', 'name email');

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'Monthly assessment not found'
            });
        }

        res.json({
            success: true,
            assessment
        });

    } catch (error) {
        console.error('Error fetching monthly assessment:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch monthly assessment',
            error: error.message
        });
    }
};

/**
 * Get patient's monthly assessments
 * @route GET /api/monthly-assessments/patient/:patientId
 * @access Private
 */
exports.getPatientMonthlyAssessments = async (req, res) => {
    try {
        const { patientId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(patientId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID format'
            });
        }

        const assessments = await MonthlyAssessment.find({ patientId })
            .populate('patientId', 'name email')
            .populate('reviewedBy', 'name email')
            .sort({ completedAt: -1 });

        res.json({
            success: true,
            assessments
        });

    } catch (error) {
        console.error('Error fetching patient monthly assessments:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch patient monthly assessments',
            error: error.message
        });
    }
}; 