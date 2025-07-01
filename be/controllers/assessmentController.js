const Assessment = require('../models/Assessment');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');

// Create an assessment


exports.createOrUpdateAssessment = async (req, res) => {
  try {
    const { patientId, responses, submitted, reviewedAt, type } = req.body;

    // Find patient profile by its _id
    const patientProfile = await PatientProfile.findById(patientId);
    if (!patientProfile) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }

    // Get the user associated with this profile
    const user = await User.findById(patientProfile.user);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Determine status
    let status = 'not_started';
    let finalReviewedAt = null;
    let assessmentType = type || 'initial';
    const requiredSections = ['basicInfo', 'symptoms', 'impact', 'History', 'consent'];
    let filledSections = [];
    if (responses && typeof responses === 'object') {
      filledSections = requiredSections.filter(section => responses[section]);
    }
    if (filledSections.length === 0) {
      status = 'not_started';
    } else if (filledSections.length < requiredSections.length) {
      status = 'in_progress';
    } else if (filledSections.length === requiredSections.length ) {
      status = 'submitted';
    }
    
    // If reviewedAt is provided, set status to 'reviewed' and type to 'follow_up'
    if (reviewedAt) {
      status = 'reviewed';
      finalReviewedAt = reviewedAt;
      assessmentType = 'follow_up'; // Change type to follow_up when reviewed
    }

    // AI fields (hardcoded or random for now)
    const aiConfidenceScore = 0.92; // or Math.random() * 0.2 + 0.8;
    const riskFlags = ['Low', 'Moderate', 'High'];
    const randomFlag = riskFlags[Math.floor(Math.random() * riskFlags.length)];

    // Prepare assessment data - ALWAYS set reviewedBy to current assigned psychiatrist
    const assessmentData = {
      patient: patientId,
      type: assessmentType,
      responses,
      aiAnalysis: { summary: 'AI analysis result' },
      aiConfidenceScore,
      riskFlags: [randomFlag],
      status,
      reviewedBy: patientProfile.assignedPsychiatrist, // Always set to current assigned psychiatrist
      reviewedAt: finalReviewedAt,
    };

    // Upsert assessment (create or update)
    const assessment = await Assessment.findOneAndUpdate(
      { patient: patientId },
      assessmentData,
      { new: true, upsert: true }
    );

    res.json({ success: true, assessment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get assessments for a doctor, with optional status and risk filters
exports.getAssessmentsForDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { status, risk } = req.query;

    // Find all patients assigned to this doctor
    const patients = await PatientProfile.find({ assignedPsychiatrist: doctorId }).select('_id');
    const patientIds = patients.map(p => p._id);

    // Build query
    const query = { patient: { $in: patientIds } };
    if (status) query.status = status;
    if (risk) query.riskFlags = { $in: [risk] };

    const assessments = await Assessment.find(query)
      .populate('patient')
      .populate('reviewedBy', 'name email profileImage');

    res.json({ success: true, assessments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get a single assessment by its ID
exports.getAssessmentById = async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const assessment = await Assessment.findById(assessmentId)
      .populate('patient')
      .populate('reviewedBy', 'name email profileImage');
    if (!assessment) {
      return res.status(404).json({ message: 'Assessment not found' });
    }
    res.json({ success: true, assessment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get assessments by patient ID
exports.getAssessmentsByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    const user = req.user; // From auth middleware

    let patientProfile = null;

    // Try to find patient profile by user ID first (for backward compatibility)
    patientProfile = await PatientProfile.findOne({ user: patientId });
    
    // If not found by user ID, try to find by patient profile ID directly
    if (!patientProfile) {
      patientProfile = await PatientProfile.findById(patientId);
    }

    if (!patientProfile) {
      return res.status(404).json({ 
        success: false, 
        message: 'Patient profile not found' 
      });
    }

    // Authorization: Patients can only access their own assessments
    // Doctors can access assessments of their assigned patients
    // Admins can access any assessment
    if (user.role === 'patient' && patientProfile.user.toString() !== user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own assessments.'
      });
    }

    if (user.role === 'psychiatrist' && patientProfile.assignedPsychiatrist?.toString() !== user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view assessments of your assigned patients.'
      });
    }

    // Get all assessments for this patient
    const assessments = await Assessment.find({ patient: patientProfile._id })
      .populate('patient')
      .populate('reviewedBy', 'name email role profileImage')
      .sort({ createdAt: -1 }); // Most recent first

    res.json({
      success: true,
      message: 'Assessments retrieved successfully',
      data: {
        patient: {
          id: patientProfile._id,
          userId: patientProfile.user,
          assignedPsychiatrist: patientProfile.assignedPsychiatrist
        },
        assessments: assessments.map(assessment => ({
          id: assessment._id,
          type: assessment.type,
          status: assessment.status,
          responses: assessment.responses,
          aiAnalysis: assessment.aiAnalysis,
          aiConfidenceScore: assessment.aiConfidenceScore,
          riskFlags: assessment.riskFlags,
          reviewedBy: assessment.reviewedBy,
          reviewedAt: assessment.reviewedAt,
          createdAt: assessment.createdAt,
          updatedAt: assessment.updatedAt
        }))
      }
    });

  } catch (err) {
    console.error('Get assessments by patient ID error:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to retrieve assessments',
      error: err.message 
    });
  }
}; 