const Assessment = require('../models/Assessment');
const PatientProfile = require('../models/PatientProfile');
const Prescription = require('../models/Prescription');
const User = require("../models/user");
const Session = require('../models/Session');

// Get all patients for a particular doctor

exports.getPatientsForDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { search = '', status, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;
    const PatientProfile = require('../models/PatientProfile');

    // Build filter
    const filter = { assignedPsychiatrist: doctorId };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) {
      filter.status = status;
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await PatientProfile.countDocuments(filter);

    // Query
    let patients = await PatientProfile.find(filter)
      .populate('user', 'name email profileImage')
      .skip(skip)
      .limit(parseInt(limit));

    // For each patient, find the last session date with this doctor and assessment status
    let results = await Promise.all(patients.map(async (patient) => {
      const lastSession = await Session.findOne({
        doctorId: doctorId,
        patientId: patient.user._id
      }).sort({ date: -1 });

      // Get assessment status for this patient
      const assessment = await Assessment.findOne({ patient: patient._id })
        .sort({ createdAt: -1 }); // Get the most recent assessment

      let assessmentStatus = 'Not Started';
      if (assessment) {
        switch (assessment.status) {
          case 'not_started':
            assessmentStatus = 'Not Started';
            break;
          case 'in_progress':
            assessmentStatus = 'In Progress';
            break;
          case 'submitted':
            assessmentStatus = 'Submitted';
            break;
          case 'reviewed':
            assessmentStatus = 'Reviewed';
            break;
          default:
            assessmentStatus = 'Not Started';
        }
      }

      return {
        ...patient.toObject(),
        lastSessionDate: lastSession ? lastSession.date : null,
        assessmentStatus: assessmentStatus,
        assessmentId: assessment ? assessment._id : null
      };
    }));

    // Sort
    if (sortBy === 'lastSession') {
      results = results.sort((a, b) => {
        if (!a.lastSessionDate && !b.lastSessionDate) return 0;
        if (!a.lastSessionDate) return 1;
        if (!b.lastSessionDate) return -1;
        if (sortOrder === 'asc') {
          return a.lastSessionDate.localeCompare(b.lastSessionDate);
        } else {
          return b.lastSessionDate.localeCompare(a.lastSessionDate);
        }
      });
    } else if (sortBy === 'name') {
      results = results.sort((a, b) => {
        const nameA = a.user.name.toLowerCase();
        const nameB = b.user.name.toLowerCase();
        if (sortOrder === 'asc') {
          return nameA.localeCompare(nameB);
        } else {
          return nameB.localeCompare(nameA);
        }
      });
    } else if (sortBy === 'assessmentStatus') {
      results = results.sort((a, b) => {
        const statusA = a.assessmentStatus.toLowerCase();
        const statusB = b.assessmentStatus.toLowerCase();
        if (sortOrder === 'asc') {
          return statusA.localeCompare(statusB);
        } else {
          return statusB.localeCompare(statusA);
        }
      });
    }

    // Filter by assessment status if provided
    const { assessmentStatus: assessmentStatusFilter } = req.query;
    if (assessmentStatusFilter) {
      results = results.filter(patient => 
        patient.assessmentStatus === assessmentStatusFilter
      );
    }

    // Recalculate pagination after filtering
    const filteredTotal = results.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedResults = results.slice(startIndex, endIndex);

    res.json({
      success: true,
      data: paginatedResults,
      pagination: {
        total: filteredTotal,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(filteredTotal / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get patients for doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve patients for doctor',
      error: error.message
    });
  }
};

// Get all assessments for a doctor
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

// Get all prescriptions for a doctor
exports.getPrescriptionsByDoctorId = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const {
      medication,
      patient,
      status,
      sortBy = 'issuedAt',
      order = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    let filter = { prescriber: doctorId };
    if (status) filter['status'] = status;
    if (medication) filter['medicationName'] = { $regex: medication, $options: 'i' };

    // Filter by patient name or email
    if (patient) {
      const patients = await PatientProfile.find({
        $or: [
          { name: { $regex: patient, $options: 'i' } },
          { email: { $regex: patient, $options: 'i' } }
        ]
      }).distinct('_id');
      filter['patient'] = { $in: patients };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Prescription.countDocuments(filter);
    const prescriptions = await Prescription.find(filter)
      .populate('patient', 'name email profileImage')
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: prescriptions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get prescriptions', error: error.message });
  }
};

// Create a new prescription
exports.createPrescription = async (req, res) => {
  try {
    const {
      session,
      patient,
      medicationName,
      dosage,
      frequency,
      durationDays,
      specialInstructions,
      prescriptionFileUrl,
      eScriptId,
      issuedAt,
      status,
      route,
      startDate,
      refillsAllowed
    } = req.body;

    const prescription = await Prescription.create({
      session,
      patient,
      medicationName,
      dosage,
      frequency,
      durationDays,
      specialInstructions,
      prescriber: req.user._id, // Set from authenticated doctor
      prescriptionFileUrl,
      eScriptId,
      issuedAt,
      status,
      route,
      startDate,
      refillsAllowed
    });

    res.status(201).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create prescription',
      error: error.message
    });
  }
};

// Get dashboard metrics for a doctor
exports.getDashboardMetrics = async (req, res) => {
  try {
    const doctorId = req.params.doctorId;
    const today = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'

    // 1. Sessions Today
    const sessionsToday = await Session.countDocuments({
      doctorId,
      date: today
    });

    // 2. Pending Response (pending assessments)
    const patientIds = await PatientProfile.find({ assignedPsychiatrist: doctorId }).distinct('_id');
    const pendingResponse = await Assessment.countDocuments({
      patient: { $in: patientIds },
      reviewedAt: null
    });

    // 3. Average Session Length (in minutes)
    const sessions = await Session.find({ doctorId });
    const avgSessionLength = sessions.length
      ? Math.round(sessions.reduce((sum, s) => sum + (s.duration || 0), 0) / sessions.length)
      : 0;

    // 4. Active Patients
    const activePatients = await PatientProfile.countDocuments({
      assignedPsychiatrist: doctorId,
      status: 'active'
    });

    res.json({
      sessionsToday,
      pendingResponse,
      avgSessionLength,
      activePatients
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard metrics' });
  }
};

// Get today's sessions for a doctor
exports.getTodaySessionsByDoctorId = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const today = new Date().toISOString().slice(0, 10); // 'YYYY-MM-DD'

    // Get today's sessions
    const todaySessions = await Session.find({
      doctorId: doctorId,
      date: today
    })
    .populate('patientId', 'name email profileImage')
    .sort({ startTime: 1 });

    // Format sessions for frontend with null checks
    const formattedSessions = todaySessions.map(session => {
      // Handle case where patientId is null or populated patient is null
      const patient = session.patientId ? {
        id: session.patientId._id,
        name: session.patientId.name || 'Unknown Patient',
        email: session.patientId.email || '',
        profileImage: session.patientId.profileImage || ''
      } : {
        id: null,
        name: 'Unknown Patient',
        email: '',
        profileImage: ''
      };

      return {
        id: session._id,
        patient: patient,
        date: session.date,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        duration: session.duration,
        type: session.type || 'consultation'
      };
    });

    res.json({
      success: true,
      data: formattedSessions
    });
  } catch (error) {
    console.error('Get today sessions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get today sessions',
      error: error.message
    });
  }
}; 