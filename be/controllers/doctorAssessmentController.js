const Assessment = require('../models/Assessment');
const PatientProfile = require('../models/PatientProfile');

exports.getAssessmentsByDoctorId = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const {
      status,
      risk,
      search,
      assessmentType,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    // Find all patients assigned to this psychiatrist
    const patientIds = await PatientProfile.find({ assignedPsychiatrist: doctorId }).distinct('_id');

    // Build filter for assessments
    let filter = { patient: { $in: patientIds } };
    if (status) filter['status'] = status;
    if (risk) filter['riskFlags'] = { $in: [risk] };
    if (assessmentType) filter['type'] = assessmentType;

    // Search by patient name or email
    if (search) {
      const patients = await PatientProfile.find({
        assignedPsychiatrist: doctorId,
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).distinct('_id');
      // Intersect with original patientIds to keep only assigned patients
      const filteredPatients = patients.filter(id => patientIds.map(String).includes(String(id)));
      filter['patient'] = { $in: filteredPatients };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Assessment.countDocuments(filter);
    const assessments = await Assessment.find(filter)
      .populate('patient', 'name email profileImage')
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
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
    res.status(500).json({ success: false, message: 'Failed to get assessments', error: error.message });
  }
};