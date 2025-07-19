const NurseSession = require('../models/NurseSession');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');

// Book a new nurse session
exports.bookNurseSession = async (req, res) => {
    try {
        const {
            patientId,
            nurseId,
            scheduledAt,
            sessionType = 'monthly_checkin',
            sessionMode = 'video',
            durationMinutes = 30
        } = req.body;

        // Validate required fields
        if (!patientId || !nurseId || !scheduledAt) {
            return res.status(400).json({
                error: 'Patient ID, Nurse ID, and scheduled time are required'
            });
        }

        // Verify patient exists
        const patient = await PatientProfile.findById(patientId);
        if (!patient) {
            return res.status(404).json({ error: 'Patient not found' });
        }

        // Verify nurse exists and has nurse role
        const nurse = await User.findOne({ _id: nurseId, role: 'nurse' });
        if (!nurse) {
            return res.status(400).json({ error: 'Invalid nurse ID or user is not a nurse' });
        }

        // Set session mode from patient's preferred session type if not provided
        let finalSessionMode = sessionMode;
        if (patient.preferred_session_type && !req.body.sessionMode) {
            finalSessionMode = patient.preferred_session_type;
            console.log(`📹 Using patient's preferred session type: ${finalSessionMode}`);
        }

        // Create nurse session
        const nurseSession = new NurseSession({
            patientId,
            nurseId,
            scheduledAt: new Date(scheduledAt),
            sessionType,
            sessionMode: finalSessionMode,
            durationMinutes
        });

        await nurseSession.save();

        // Auto-assign nurse to patient if not already assigned
        if (!patient.assigned_nurse_id || patient.assigned_nurse_id.toString() !== nurseId) {
            await patient.assignNurse(nurseId);
            console.log(`👩‍⚕️ Auto-assigned nurse ${nurseId} to patient ${patientId}`);
        }

        // Update patient's care plan onboarding status
        await patient.updateCarePlanOnboardingStatus();

        // Populate the response
        await nurseSession.populate([
            { path: 'patientId', select: 'name email' },
            { path: 'nurseId', select: 'name email' }
        ]);

        res.status(201).json({
            message: 'Nurse session booked successfully',
            session: nurseSession
        });

    } catch (error) {
        console.error('Error booking nurse session:', error);
        res.status(500).json({
            error: 'Failed to book nurse session',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Get nurse sessions for a patient
exports.getPatientNurseSessions = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { status, limit = 10, page = 1 } = req.query;

        const query = { patientId };
        if (status) query.status = status;

        const sessions = await NurseSession.find(query)
            .populate('nurseId', 'name email')
            .sort({ scheduledAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await NurseSession.countDocuments(query);

        res.json({
            sessions,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalSessions: total
            }
        });

    } catch (error) {
        console.error('Error fetching patient nurse sessions:', error);
        res.status(500).json({ error: 'Failed to fetch nurse sessions' });
    }
};

// Get nurse sessions for a specific nurse
exports.getNurseSchedule = async (req, res) => {
    try {
        const { nurseId } = req.params;
        const { status, date, limit = 20, page = 1 } = req.query;

        const query = { nurseId };
        if (status) query.status = status;
        
        // Filter by specific date if provided
        if (date) {
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            query.scheduledAt = { $gte: startDate, $lt: endDate };
        }

        const sessions = await NurseSession.find(query)
            .populate('patientId', 'name email preferred_session_type')
            .sort({ scheduledAt: 1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await NurseSession.countDocuments(query);

        res.json({
            sessions,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalSessions: total
            }
        });

    } catch (error) {
        console.error('Error fetching nurse schedule:', error);
        res.status(500).json({ error: 'Failed to fetch nurse schedule' });
    }
};

// Complete a nurse session
exports.completeNurseSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const {
            sessionNotes,
            focusAreas,
            recommendationsGiven,
            actionItems,
            escalationNeeded = false,
            escalationReason
        } = req.body;

        const session = await NurseSession.findById(sessionId);
        if (!session) {
            return res.status(404).json({ error: 'Nurse session not found' });
        }

        if (session.status === 'completed') {
            return res.status(400).json({ error: 'Session is already completed' });
        }

        // Complete the session
        await session.completeSession({
            sessionNotes,
            focusAreas,
            recommendationsGiven,
            actionItems,
            escalationNeeded,
            escalationReason
        });

        await session.populate([
            { path: 'patientId', select: 'name email' },
            { path: 'nurseId', select: 'name email' }
        ]);

        res.json({
            message: 'Nurse session completed successfully',
            session
        });

    } catch (error) {
        console.error('Error completing nurse session:', error);
        res.status(500).json({ error: 'Failed to complete nurse session' });
    }
};

// Update nurse session status
exports.updateSessionStatus = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { status } = req.body;

        const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                error: 'Invalid status',
                validStatuses
            });
        }

        const session = await NurseSession.findByIdAndUpdate(
            sessionId,
            { status },
            { new: true }
        ).populate([
            { path: 'patientId', select: 'name email' },
            { path: 'nurseId', select: 'name email' }
        ]);

        if (!session) {
            return res.status(404).json({ error: 'Nurse session not found' });
        }

        res.json({
            message: 'Session status updated successfully',
            session
        });

    } catch (error) {
        console.error('Error updating session status:', error);
        res.status(500).json({ error: 'Failed to update session status' });
    }
};

// Get session by ID
exports.getNurseSessionById = async (req, res) => {
    try {
        const { sessionId } = req.params;

        const session = await NurseSession.findById(sessionId)
            .populate('patientId', 'name email preferred_session_type preferred_appointment_times')
            .populate('nurseId', 'name email');

        if (!session) {
            return res.status(404).json({ error: 'Nurse session not found' });
        }

        res.json({ session });

    } catch (error) {
        console.error('Error fetching nurse session:', error);
        res.status(500).json({ error: 'Failed to fetch nurse session' });
    }
};

// Get dashboard stats for nurse
exports.getNurseDashboardStats = async (req, res) => {
    try {
        const { nurseId } = req.params;

        const today = new Date();
        const startOfToday = new Date(today.setHours(0, 0, 0, 0));
        const endOfToday = new Date(today.setHours(23, 59, 59, 999));

        // Get today's sessions
        const todaySessions = await NurseSession.countDocuments({
            nurseId,
            scheduledAt: { $gte: startOfToday, $lte: endOfToday }
        });

        // Get pending sessions
        const pendingSessions = await NurseSession.countDocuments({
            nurseId,
            status: { $in: ['scheduled', 'in_progress'] }
        });

        // Get completed sessions this month
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const completedThisMonth = await NurseSession.countDocuments({
            nurseId,
            status: 'completed',
            completedAt: { $gte: startOfMonth }
        });

        // Get assigned patients count
        const assignedPatientsCount = await PatientProfile.countDocuments({
            assigned_nurse_id: nurseId
        });

        res.json({
            todaySessions,
            pendingSessions,
            completedThisMonth,
            assignedPatientsCount
        });

    } catch (error) {
        console.error('Error fetching nurse dashboard stats:', error);
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
}; 