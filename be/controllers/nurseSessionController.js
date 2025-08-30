const NurseSession = require('../models/NurseSession');
const User = require('../models/user');
const PatientProfile = require('../models/PatientProfile');
const mongoose = require('mongoose');
const { createZoomMeeting } = require('../utils/zoom');
const Availability = require('../models/Availability');

// Helper function to convert 12-hour time to 24-hour time
const convertTo24Hour = (time) => {
    try {
        const [timePart, meridiem] = time.split(' ');
        let [hours, minutes] = timePart.split(':').map(num => parseInt(num, 10));
        
        if (meridiem.toUpperCase() === 'PM' && hours !== 12) {
            hours += 12;
        } else if (meridiem.toUpperCase() === 'AM' && hours === 12) {
            hours = 0;
        }
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } catch (error) {
        console.error('Error converting time:', error);
        throw new Error(`Invalid time format: ${time}. Expected format: "HH:MM AM/PM"`);
    }
};

// Helper function to check if a time slot is available
const checkSlotAvailability = async (nurseId, sessionDate, slotStart24h, slotEnd24h) => {
    // Get nurse's availability
    const nurseAvailability = await Availability.findOne({ userId: nurseId });
    
    if (!nurseAvailability) {
        throw new Error('Nurse has not set their availability');
    }

    // Get weekday from date
    const weekday = sessionDate.toLocaleDateString('en-US', { weekday: 'long' });
    const dayAvailability = nurseAvailability.availability[weekday];

    // Check if nurse is available on this day
    if (!dayAvailability || !dayAvailability.start || !dayAvailability.end) {
        throw new Error('Nurse is not available on this day');
    }

    // Convert availability times to 24-hour format
    const dayStart24h = convertTo24Hour(dayAvailability.start);
    const dayEnd24h = convertTo24Hour(dayAvailability.end);

    // Check if slot is within nurse's availability window
    if (slotStart24h < dayStart24h || slotEnd24h > dayEnd24h) {
        return false;
    }

    return true;
};

// Helper function to check if session is missed
const checkAndUpdateMissedSessions = async (sessions) => {
    const now = new Date();
    
    for (const session of sessions) {
        if (session.status === 'scheduled') {
            const sessionDate = new Date(session.date);
            const [hours, minutes] = session.endTime.split(':');
            const period = session.endTime.includes('PM') ? 'PM' : 'AM';
            
            // Convert 12-hour format to 24-hour
            let hour = parseInt(hours);
            if (period === 'PM' && hour !== 12) hour += 12;
            if (period === 'AM' && hour === 12) hour = 0;
            
            sessionDate.setHours(hour, parseInt(minutes), 0);
            
            // If session end time has passed and status is still scheduled, mark as missed
            if (sessionDate < now) {
                await NurseSession.findByIdAndUpdate(session._id, { status: 'missed' });
                session.status = 'missed';
            }
        }
    }
    return sessions;
};


// Book a new nurse session
exports.bookNurseSession = async (req, res) => {
    try {
        const {
            patientId,
            nurseId,
            date,
            startTime,
            endTime,
            sessionType = 'monthly_checkin',
            sessionMode ,
            durationMinutes = 20
        } = req.body;

        console.log('Booking nurse session with data:', req.body);


        
        // Validate required fields
        if (!patientId || !nurseId || !date || !startTime || !endTime) {
            return res.status(400).json({
                error: 'Patient ID, Nurse ID, date, start time, and end time are required',
                received: req.body
            });
        }

        // First try to find patient profile by user ID
        let patient = await PatientProfile.findOne({ user: patientId }).populate('user', 'name email');
        
        // If not found, try to find by direct profile ID
        if (!patient) {
            patient = await PatientProfile.findById(patientId).populate('user', 'name email');
            
            // If still not found, try to create a new profile
            if (!patient) {
                const user = await User.findById(patientId);
                if (!user) {
                    return res.status(404).json({ error: 'Patient not found' });
                }
                
                // Create new patient profile
                patient = await PatientProfile.create({
                    user: user._id,
                    name: user.name,
                    email: user.email
                });
                await patient.populate('user', 'name email');
            }
        }

        // Verify nurse exists and has nurse role
        const nurse = await User.findOne({ _id: nurseId, role: 'nurse' });
        if (!nurse) {
            return res.status(400).json({ error: 'Invalid nurse ID or user is not a nurse' });
        }

        // Create Zoom meeting for video sessions
        let zoomDetails = {};
        if (sessionMode === 'video') {
            try {
                // Format date and time for Zoom
                const [timePart, meridiem] = startTime.split(' ');
                let [hours, minutes] = timePart.split(':').map(num => parseInt(num, 10));
                
                // Convert to 24-hour format
                if (meridiem.toUpperCase() === 'PM' && hours !== 12) {
                    hours += 12;
                } else if (meridiem.toUpperCase() === 'AM' && hours === 12) {
                    hours = 0;
                }

                const [year, month, day] = date.split('-');
                const startDateTime = new Date(year, month - 1, day, hours, minutes);
                
                const zoomMeeting = await createZoomMeeting({
                    topic: `Nurse Session with ${patient.name || 'Patient'}`,
                    startTime: startDateTime.toISOString(),
                    duration: durationMinutes
                });

                zoomDetails = {
                    zoomMeetingId: zoomMeeting.id,
                    zoomJoinUrl: zoomMeeting.join_url,
                    zoomStartUrl: zoomMeeting.start_url
                };

                console.log('Zoom meeting created:', zoomDetails);
            } catch (error) {
                console.error('Failed to create Zoom meeting:', error);
                return res.status(500).json({
                    error: 'Failed to create Zoom meeting',
                    details: error.message
                });
            }
        }

        // Parse the date and time for session creation
        const [timePart, meridiem] = startTime.split(' ');
        let [hours, minutes] = timePart.split(':').map(num => parseInt(num, 10));
        
        // Convert to 24-hour format
        if (meridiem.toUpperCase() === 'PM' && hours !== 12) {
            hours += 12;
        } else if (meridiem.toUpperCase() === 'AM' && hours === 12) {
            hours = 0;
        }

        const [year, month, day] = date.split('-');
        const sessionDateTime = new Date(year, month - 1, day, hours, minutes);

        // Validate the date
        if (isNaN(sessionDateTime.getTime())) {
            return res.status(400).json({
                error: 'Invalid date or time format',
                details: 'Please ensure date is in YYYY-MM-DD format and time is in HH:MM AM/PM format'
            });
        }

        // Create nurse session with Zoom details if video session
        const session = await NurseSession.create({
            patientId: patient._id,
            nurseId,
            date: sessionDateTime,
            startTime,
            endTime,
            sessionType,
            sessionMode,
            durationMinutes,
            status: 'scheduled',
            scheduledAt: sessionDateTime,
            ...zoomDetails  // Add Zoom details if video session
        });

        // Populate session details
        await session.populate([
            { path: 'patientId', select: 'name email' },
            { path: 'nurseId', select: 'name email' }
        ]);

        // Auto-assign nurse to patient if not already assigned
        if (!patient.assigned_nurse_id || patient.assigned_nurse_id.toString() !== nurseId) {
            patient.assigned_nurse_id = nurseId;
            await patient.save();
            console.log(`👩‍⚕️ Auto-assigned nurse ${nurseId} to patient ${patientId}`);
        }

        res.status(201).json({
            message: 'Nurse session booked successfully',
            session: {
                id: session._id,
                doctor: {
                    id: nurse._id,
                    name: nurse.name,
                    email: nurse.email,
                    profileImage: nurse.profileImage,
                    role: 'nurse'
                },
                patient: {
                    id: patient.user._id,
                    name: patient.user.name,
                    email: patient.user.email
                },
                date: session.date.toISOString().split('T')[0],
                startTime: session.startTime,
                endTime: session.endTime,
                status: session.status,
                sessionType: session.sessionType,
                sessionMode: session.sessionMode,
                durationMinutes: session.durationMinutes,
                scheduledAt: session.scheduledAt,
                ...(session.sessionMode === 'video' && {
                    zoomMeetingId: session.zoomMeetingId,
                    zoomJoinUrl: session.zoomJoinUrl,
                    zoomStartUrl: session.zoomStartUrl
                })
            }
        });
    } catch (error) {
        console.error('Error booking nurse session:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to book nurse session',
            error: error.message
        });
    }
};

// Get nurse sessions for a patient
exports.getPatientNurseSessions = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { status, limit = 10, page = 1 } = req.query;

        if (!patientId) {
            return res.status(400).json({ error: 'Patient ID is required' });
        }

        const query = { patientId };
        if (status) query.status = status;

        const sessions = await NurseSession.find(query)
            .populate('nurseId', 'name email profileImage role')
            .sort({ scheduledAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Check and update any missed sessions
        const updatedSessions = await checkAndUpdateMissedSessions(sessions);

        const total = await NurseSession.countDocuments(query);

        res.json({
            sessions: updatedSessions,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalSessions: total
            }
        });

    } catch (error) {
        console.error('Error fetching patient nurse sessions:', error);
        res.status(500).json({ error: 'Failed to fetch nurse sessions', details: error.message });
    }
};

// Get nurse sessions for a specific nurse
exports.getNurseSchedule = async (req, res) => {
    try {
        const { nurseId } = req.params;
        const { status, date, dateFrom, dateTo, patientName, sortBy = 'upcoming', limit = 20, page = 1 } = req.query;

        const query = { nurseId };
        if (status && status !== 'all status') {
            query.status = status.toLowerCase();
        }
        
        // Handle date filtering (both single date and date range)
        if (date) {
            // Single date query
            const startDate = new Date(date);
            startDate.setUTCHours(0, 0, 0, 0);
            
            const endDate = new Date(date);
            endDate.setUTCHours(23, 59, 59, 999);
            
            query.date = { 
                $gte: startDate,
                $lte: endDate
            };
        } else if (dateFrom && dateTo) {
            // Date range query
            const startDate = new Date(dateFrom);
            startDate.setUTCHours(0, 0, 0, 0);
            
            const endDate = new Date(dateTo);
            endDate.setUTCHours(23, 59, 59, 999);
            
            query.date = { 
                $gte: startDate,
                $lte: endDate
            };
        }

        // Handle patient name search
        if (patientName) {
            const patientProfiles = await PatientProfile.find({
                'name': { $regex: patientName, $options: 'i' }
            });
            const patientIds = patientProfiles.map(profile => profile._id);
            query.patientId = { $in: patientIds };
        }

        // Determine sort order
        let sortOptions = {};
        switch(sortBy.toLowerCase()) {
            case 'upcoming':
                sortOptions = { date: 1, startTime: 1 };
                break;
            case 'recent':
                sortOptions = { date: -1, startTime: -1 };
                break;
            case 'patient name':
                sortOptions = { date: 1, startTime: 1 };
                break;
            default:
                sortOptions = { date: 1, startTime: 1 };
        }

        let sessions = await NurseSession.find(query)
            .populate('patientId', 'name email preferred_session_type')
            .sort(sortOptions)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Check and update missed sessions
        sessions = await checkAndUpdateMissedSessions(sessions);

        // Format sessions to include all necessary fields
        const formattedSessions = sessions.map(session => ({
            _id: session._id,
            startTime: session.startTime,
            endTime: session.endTime,
            patientName: session.patientId?.name || 'Unknown Patient',
            sessionType: session.sessionType,
            status: session.status,
            date: session.date,
            sessionMode: session.sessionMode,
            aiReviewed: session.aiReviewed,
            monthlyAssessmentCompleted: session.monthlyAssessmentCompleted,
            // Include Zoom URLs for video sessions
            ...(session.sessionMode === 'video' && {
                zoomMeetingId: session.zoomMeetingId,
                zoomJoinUrl: session.zoomJoinUrl,
                zoomStartUrl: session.zoomStartUrl
            })
        }));

        // Handle patient name sorting if needed
        if (sortBy.toLowerCase() === 'patient name') {
            formattedSessions.sort((a, b) => {
                const nameA = a.patientName || '';
                const nameB = b.patientName || '';
                return nameA.localeCompare(nameB);
            });
        }

        const total = await NurseSession.countDocuments(query);

        res.json({
            sessions: formattedSessions,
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

        const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled', 'missed'];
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


// Get nurse session by ID - Simplified version
exports.getNurseSessionById = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('Getting session by ID:', id);

        // Basic validation
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ 
                error: 'Invalid session ID format'
            });
        }

        // Find session with populated fields
        const session = await NurseSession.findById(id)
            .populate('nurseId', 'name email profileImage role')
            .populate({
                path: 'patientId',
                populate: {
                    path: 'user',
                    select: 'name email'
                }
            });

        if (!session) {
            return res.status(404).json({ 
                error: 'Session not found' 
            });
        }

        // Format response using the stored start and end times
        const response = {
            session: {
                id: session._id,
                doctor: {
                    id: session.nurseId._id,
                    name: session.nurseId.name,
                    email: session.nurseId.email,
                    profileImage: session.nurseId.profileImage,
                    role: 'nurse'
                },
                patient: {
                    id: session.patientId.user._id,
                    name: session.patientId.user.name,
                    email: session.patientId.user.email
                },
                date: session.date.toISOString().split('T')[0],
                startTime: session.startTime,
                endTime: session.endTime,
                status: session.status,
                sessionType: session.sessionType,
                sessionMode: session.sessionMode,
                scheduledAt: session.scheduledAt
            }
        };

        res.json(response);
    } catch (error) {
        console.error('Error fetching session:', error);
        res.status(500).json({ 
            error: 'Failed to fetch session details' 
        });
    }
};


// Get dashboard stats for nurse
exports.getNurseDashboardStats = async (req, res) => {
    try {
        const { nurseId } = req.params;

        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to start of today
        const startOfToday = new Date(today);
        const endOfToday = new Date(today);
        endOfToday.setHours(23, 59, 59, 999);

        // Get today's sessions - use date field instead of scheduledAt
        const todaySessions = await NurseSession.countDocuments({
            nurseId,
            date: {
                $gte: startOfToday,
                $lte: endOfToday
            }
        });

        // Get pending sessions - only count sessions that are scheduled and not completed
        const pendingSessions = await NurseSession.countDocuments({
            nurseId,
            status: 'scheduled',
            // monthlyAssessmentCompleted: false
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

// Get recent nurse sessions with limit
exports.getRecentNurseSessions = async (req, res) => {
    try {
        const { nurseId } = req.params;
        const { limit = 3 } = req.query;

        // Get recent sessions
        const sessions = await NurseSession.find({ nurseId })
            .populate({
                path: 'patientId',
                populate: {
                    path: 'user',
                    select: 'name email'
                }
            })
            .sort({ scheduledAt: -1 })
            .limit(parseInt(limit));

        // Format the sessions
        const formattedSessions = sessions.map(session => ({
            id: session._id,
            patientName: session.patientId.user.name,
            patientEmail: session.patientId.user.email,
            date: session.date.toISOString().split('T')[0],
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            sessionType: session.sessionType,
            sessionMode: session.sessionMode
        }));

        // Get total sessions count for "View All" button
        const totalSessions = await NurseSession.countDocuments({ nurseId });

        res.json({
            sessions: formattedSessions,
            total: totalSessions,
            hasMore: totalSessions > limit
        });

    } catch (error) {
        console.error('Error fetching recent nurse sessions:', error);
        res.status(500).json({ error: 'Failed to fetch recent sessions' });
    }
}; 

// Update nurse session time slot
exports.updateSessionTimeSlot = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { startTime, endTime, date } = req.body;

        // Validate session exists
        const session = await NurseSession.findById(sessionId);
        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }

        // Log the current session state
        console.log('Updating session:', {
            id: sessionId,
            currentStatus: session.status,
            currentStartTime: session.startTime,
            currentEndTime: session.endTime,
            currentDate: session.date,
            newStartTime: startTime,
            newEndTime: endTime,
            newDate: date
        });

        // Convert times to 24-hour format for comparison
        const slotStart24h = convertTo24Hour(startTime);
        const slotEnd24h = convertTo24Hour(endTime);

        // Parse the session date
        const sessionDate = date ? new Date(date) : session.date;

        // Validate that the new time is in the future
        const now = new Date();
        const newSessionDateTime = new Date(sessionDate);
        const [hours, minutes] = slotStart24h.split(':');
        newSessionDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        if (newSessionDateTime <= now) {
            return res.status(400).json({ error: 'Cannot reschedule to a past time' });
        }

        try {
            // Check if the selected time slot is within nurse's availability
            const isSlotAvailable = await checkSlotAvailability(
                session.nurseId,
                sessionDate,
                slotStart24h,
                slotEnd24h
            );

            if (!isSlotAvailable) {
                return res.status(400).json({ error: 'Selected time slot is outside nurse\'s availability window' });
            }
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }

        // Check if the slot is already booked by another session
        const startDateTime = new Date(`${sessionDate.toISOString().split('T')[0]}T${slotStart24h}:00.000Z`);
        const endDateTime = new Date(`${sessionDate.toISOString().split('T')[0]}T${slotEnd24h}:00.000Z`);

        const existingSession = await NurseSession.findOne({
            _id: { $ne: sessionId }, // Exclude current session
            nurseId: session.nurseId,
            scheduledAt: {
                $lt: endDateTime,
                $gt: startDateTime
            },
            status: { $in: ['scheduled', 'in_progress'] }
        });

        if (existingSession) {
            return res.status(409).json({ error: 'This slot is already booked' });
        }

        // Update the session
        session.startTime = startTime;
        session.endTime = endTime;
        if (date) {
            session.date = sessionDate;
        }
        session.scheduledAt = startDateTime;
        
        // Set status back to scheduled when rescheduling
        const oldStatus = session.status;
        session.status = 'scheduled';
        await session.save();

        console.log('Session updated successfully:', {
            id: sessionId,
            oldStatus,
            newStatus: session.status,
            newStartTime: session.startTime,
            newEndTime: session.endTime,
            newDate: session.date
        });

        // Populate and format the response
        await session.populate([
            { path: 'nurseId', select: 'name email profileImage role' },
            { path: 'patientId', populate: { path: 'user', select: 'name email' } }
        ]);

        const response = {
            session: {
                id: session._id,
                doctor: {
                    id: session.nurseId._id,
                    name: session.nurseId.name,
                    email: session.nurseId.email,
                    profileImage: session.nurseId.profileImage,
                    role: 'nurse'
                },
                patient: {
                    id: session.patientId.user._id,
                    name: session.patientId.user.name,
                    email: session.patientId.user.email
                },
                date: session.date.toISOString().split('T')[0],
                startTime: session.startTime,
                endTime: session.endTime,
                status: session.status,
                sessionType: session.sessionType,
                sessionMode: session.sessionMode,
                scheduledAt: session.scheduledAt
            }
        };

        res.json({
            message: 'Session time slot updated successfully',
            session: response.session
        });

    } catch (error) {
        console.error('Error updating session time slot:', error);
        res.status(500).json({ error: 'Failed to update session time slot' });
    }
}; 

// Get patients assigned to a nurse
exports.getNurseAssignedPatients = async (req, res) => {
    try {
        const { nurseId } = req.params;
        const { search = '', subscription_status, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;

        // Build filter
        const filter = { assigned_nurse_id: nurseId };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (subscription_status) {
            filter.subscription_status = subscription_status;
        }

        // Fetch patients with pagination
        const patients = await PatientProfile.find(filter)
            .populate('user', 'name email profileImage')
            .sort({ [sortBy]: sortOrder === 'asc' ? 1 : -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Get total count for pagination
        const total = await PatientProfile.countDocuments(filter);

        res.json({
            success: true,
            patients,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalPatients: total
            }
        });

    } catch (error) {
        console.error('Error fetching nurse assigned patients:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch assigned patients',
            error: error.message
        });
    }
}; 

exports.submitSessionFeedback = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { rating, feedback } = req.body;

    // Validate session exists
    const session = await NurseSession.findById(sessionId).populate('patientId');
    if (!session) {
      return res.status(404).json({
        success: false,
        message: 'Session not found'
      });
    }

    // Validate that the requesting user is the patient of this session
    if (!session.patientId?.user || session.patientId.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to submit feedback for this session'
      });
    }

    // Validate that the session is completed
    if (session.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only submit feedback for completed sessions'
      });
    }

    // Validate that feedback hasn't already been submitted
    if (session.feedback && session.feedback.submittedAt) {
      return res.status(400).json({
        success: false,
        message: 'Feedback has already been submitted for this session'
      });
    }

    // Update session with feedback
    session.feedback = {
      rating,
      comment: feedback || null,
      submittedAt: new Date()
    };

    await session.save();

    res.status(200).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        sessionId: session._id,
        feedback: session.feedback
      }
    });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting feedback',
      error: error.message
    });
  }
};

// Add session notes
exports.addSessionNotes = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { notes } = req.body;

    if (!notes || !notes.trim()) {
      return res.status(400).json({ error: 'Notes cannot be empty' });
    }

    const session = await NurseSession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    if (session.status !== 'completed') {
      return res.status(400).json({ error: 'Can only add notes to completed sessions' });
    }

    session.sessionNotes = {
      content: notes.trim(),
      addedAt: new Date()
    };

    await session.save();

    res.json({
      message: 'Session notes added successfully',
      session
    });

  } catch (error) {
    console.error('Error adding session notes:', error);
    res.status(500).json({ error: 'Failed to add session notes' });
  }
};


exports.updateSessionAttempStatus = async (session_id) => {
    
  try {
    const updated = await NurseSession.findByIdAndUpdate(
      session_id,
      {
        $set: {
          isAssementAttend: true,
        }
      },
      { new: true } // return updated doc
    );

    return updated;
  } catch (err) {
    console.error("Error updating session status:", err);
    throw err;
  }
};

