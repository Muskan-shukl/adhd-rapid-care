const MonthlyAssessment = require('../models/MonthlyAssessment');
const PatientProfile = require('../models/PatientProfile');
const NurseSession = require('../models/NurseSession');
const {updateSessionAttempStatus} = require("../controllers/nurseSessionController")
const mongoose = require('mongoose');

// Helper function to update nurse session monthly assessment status
const updateNurseSessionAssessmentStatus = async (sessionId, assessmentId) => {
  try {
    const session = await NurseSession.findById(sessionId);
    if (session) {
      session.monthlyAssessmentCompleted = true;
      session.monthlyAssessmentId = assessmentId;
      await session.save();
    }
  } catch (error) {
    console.error('Error updating nurse session assessment status:', error);
  }
};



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

        // Update nurse session assessment status
        await updateNurseSessionAssessmentStatus(sessionId, assessment._id);
        //update session update seesion assement attempt
        await updateSessionAttempStatus(sessionId)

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

exports.getMonthlyAssessmentBySessionId = async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID format'
            });
        }

        const assessment = await MonthlyAssessment.findOne({ sessionId })
            .populate('patientId', 'name email')
            .populate('reviewedBy', 'name email');

        if (!assessment) {
            return res.status(404).json({
                success: false,
                message: 'No monthly assessment found for this session'
            });
        }

        res.json({
            success: true,
            assessment
        });

    } catch (error) {
        console.error('Error fetching monthly assessment by session:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch monthly assessment',
            error: error.message
        });
    }
};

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