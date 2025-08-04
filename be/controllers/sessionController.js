const Session = require('../models/Session');
const User = require('../models/user');
const { Types } = require('mongoose');
const AiAnalysis = require('../models/AIAnalysis');
const NurseSession = require('../models/NurseSession');

// Get all sessions with filtering
exports.getSessions = async (req, res) => {
    try {
        const {
            patientName,
            doctorName,
            status,
            type,
            date, // Single session date
            dateFrom,
            dateTo,
            page = 1,
            limit = 9,
            sortBy = 'date',
            sortOrder = 'desc'
        } = req.query;

        console.log('Received query parameters:', req.query); // Debug log
        console.log('Date parameters:', { dateFrom, dateTo, date }); // Debug log

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        const pipeline = [];

        // Step 1: Match basic filters
        const matchStage = {};
        if (status) matchStage.status = status;
        if (type) matchStage.type = type;
        // Date filter logic
        if (dateFrom || dateTo) {
            matchStage.date = {};
            if (dateFrom) matchStage.date.$gte = dateFrom;
            if (dateTo) matchStage.date.$lte = dateTo;
            console.log('Date filter applied:', matchStage.date); // Debug log
        } else if (date) {
            matchStage.date = date; // exact match if no range
            console.log('Single date filter applied:', matchStage.date); // Debug log
        }
        pipeline.push({ $match: matchStage });

        // Step 2: Join doctor
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'doctorId',
                foreignField: '_id',
                as: 'doctor'
            }
        });
        pipeline.push({ $unwind: '$doctor' });

        // Step 3: Join patient
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'patientId',
                foreignField: '_id',
                as: 'patient'
            }
        });
        pipeline.push({ $unwind: '$patient' });

        // Step 4: Name search
        const nameFilters = [];
        if (patientName) nameFilters.push({ 'patient.name': { $regex: patientName, $options: 'i' } });
        if (doctorName) nameFilters.push({ 'doctor.name': { $regex: doctorName, $options: 'i' } });
        if (nameFilters.length > 0) {
            pipeline.push({ $match: { $and: nameFilters } });
        }

        // Step 5: Sort and paginate
        pipeline.push({ $sort: sort });

        const countPipeline = [...pipeline];
        countPipeline.push({ $count: 'total' });

        pipeline.push({ $skip: skip });
        pipeline.push({ $limit: parseInt(limit) });

        // Step 6: Execute
        const [sessions, totalResult] = await Promise.all([
            Session.aggregate(pipeline),
            Session.aggregate(countPipeline)
        ]);

        const totalSessions = totalResult[0]?.total || 0;
        const totalPages = Math.ceil(totalSessions / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        // Step 7: Format result and check referral verification
        const Referral = require('../models/Referral');
        const formattedSessions = await Promise.all(sessions.map(async session => {
            // Check if the session doctor has verified the patient's referral
            let canStartSession = false;
            try {
                const referral = await Referral.findOne({
                    patient: session.patient._id,
                    status: 'verified',
                    verifiedBy: session.doctor._id // Must be verified by THIS doctor
                });
                canStartSession = !!referral;
            } catch (error) {
                console.error('Error checking referral verification:', error);
                canStartSession = false;
            }

            return {
            id: session._id,
            doctor: {
                id: session.doctor._id,
                name: session.doctor.name,
                email: session.doctor.email,
                role: session.doctor.role,
                profileImage: session.doctor.profileImage
            },
            patient: {
                id: session.patient._id,
                name: session.patient.name,
                email: session.patient.email,
                role: session.patient.role,
                profileImage: session.patient.profileImage
            },
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            duration: session.duration,
            type: session.type || 'consultation',
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
            zoomJoinUrl: session.zoomJoinUrl,
            zoomStartUrl: session.zoomStartUrl,
                canStartSession: canStartSession
            };
        }));

        res.json({
            success: true,
            message: 'Sessions retrieved successfully',
            data: {
                sessions: formattedSessions,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalSessions,
                    hasNextPage,
                    hasPrevPage,
                    limit: parseInt(limit)
                },
                filters: {
                    patientName: patientName || null,
                    doctorName: doctorName || null,
                    status: status || null,
                    type: type || null,
                    date: date || null,
                    dateFrom: dateFrom || null,
                    dateTo: dateTo || null
                }
            }
        });

    } catch (error) {
        console.error('Get sessions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve sessions',
            error: error.message
        });
    }
};


// Get session by ID
exports.getSessionById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = req.user; // From auth middleware
        
        console.log('Looking for session with ID:', id);
        console.log('User requesting session:', { userId: user._id, role: user.role });

        // Validate ObjectId format
        if (!id || !require('mongoose').Types.ObjectId.isValid(id)) {
            console.log('Invalid ObjectId format:', id);
            return res.status(400).json({
                success: false,
                message: 'Invalid session ID format'
            });
        }

        const session = await Session.findById(id)
            .populate('doctorId', 'name email role profileImage')
            .populate('patientId', 'name email role profileImage');

        if (!session) {
            console.log('Session not found for ID:', id);
            return res.status(404).json({
                success: false,
                message: 'Session not found'
            });
        }

        // Authorization: Patients can only access their own sessions
        // Admins and doctors can access any session
        if (user.role === 'patient' && session.patientId._id.toString() !== user._id.toString()) {
            console.log('Patient unauthorized access attempt:', {
                patientId: session.patientId._id,
                userId: user._id
            });
            return res.status(403).json({
                success: false,
                message: 'Access denied. You can only view your own sessions.'
            });
        }

        console.log('Found session:', {
            id: session._id,
            doctorId: session.doctorId?._id,
            patientId: session.patientId?._id,
            date: session.date,
            status: session.status
        });

        // Check if the session doctor has verified the patient's referral
        const Referral = require('../models/Referral');
        let canStartSession = false;
        try {
            const referral = await Referral.findOne({
                patient: session.patientId._id,
                status: 'verified',
                verifiedBy: session.doctorId._id // Must be verified by THIS doctor
            });
            canStartSession = !!referral;
        } catch (error) {
            console.error('Error checking referral verification:', error);
            canStartSession = false;
        }

        const formattedSession = {
            id: session._id,
            doctor: {
                id: session.doctorId._id,
                name: session.doctorId.name,
                email: session.doctorId.email,
                role: session.doctorId.role,
                profileImage: session.doctorId.profileImage
            },
            patient: {
                id: session.patientId._id,
                name: session.patientId.name,
                email: session.patientId.email,
                role: session.patientId.role,
                profileImage: session.patientId.profileImage
            },
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            duration: session.duration,
            type: session.type || 'consultation',
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
            zoomJoinUrl: session.zoomJoinUrl,
            zoomStartUrl: session.zoomStartUrl,
            canStartSession: canStartSession
        };

        res.json({
            success: true,
            message: 'Session retrieved successfully',
            data: formattedSession
        });

    } catch (error) {
        console.error('Get session by ID error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve session',
            error: error.message
        });
    }
};

// Get session overview (counts by status)
exports.getSessionOverview = async (req, res) => {
    try {
        // Aggregate counts for each status
        const counts = await Session.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } }
        ]);

        // Map counts to status
        let overview = {
            scheduled: 0,
            in_progress: 0,
            completed: 0,
            cancelled: 0
        };
        counts.forEach(item => {
            if (item._id === 'scheduled') {
                overview.scheduled = item.count;
            } else if (item._id === 'in_progress') {
                overview.in_progress = item.count;
            } else if (item._id === 'completed') {
                overview.completed = item.count;
            } else if (item._id === 'cancelled') {
                overview.cancelled = item.count;
            }
        });

        res.json({
            success: true,
            data: overview
        });
    } catch (error) {
        console.error('Get session overview error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve session overview',
            error: error.message
        });
    }
};

// Get today's schedule (all sessions for today with doctor and patient names and start time)
exports.getTodaySchedule = async (req, res) => {
    try {
        // Get current date in UTC
        const now = new Date();

        // Get today's date components in UTC
        const utcYear = now.getUTCFullYear();
        const utcMonth = now.getUTCMonth();
        const utcDate = now.getUTCDate();

        // Build start and end of UTC day
        const startOfDay = new Date(Date.UTC(utcYear, utcMonth, utcDate, 0, 0, 0, 0));
        const endOfDay = new Date(Date.UTC(utcYear, utcMonth, utcDate, 23, 59, 59, 999));

        console.log('Looking for sessions on date:', now.toISOString().split('T')[0]);
        console.log('UTC Range:', startOfDay.toISOString(), '-', endOfDay.toISOString());

        const sessions = await NurseSession.find({
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        })
            .populate('nurseId', 'name profileImage')
            .populate('patientId', 'name profileImage')
            .sort({ startTime: 1 });

        console.log('Found sessions:', sessions.length);
        console.log('Sessions:', sessions);

        const result = sessions.map(session => ({
            patientName: session.patientId?.name || 'Unknown',
            patientImage: session.patientId?.profileImage || null,
            doctorName: session.nurseId?.name || 'Unknown',
            startTime: session.startTime,
            sessionMode: session.sessionMode,
            sessionType: session.sessionType,
            status: session.status,
        }));

        console.log('Formatted result:', result);

        res.json({
            success: true,
            data: result
        });

    } catch (error) {
        console.error('Get today schedule error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve today schedule',
            error: error.message
        });
    }
};

// Update session status
exports.updateSessionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ['scheduled', 'in_progress', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: scheduled, in_progress, completed, cancelled'
            });
        }

        const session = await Session.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        ).populate('doctorId', 'name email role profileImage')
         .populate('patientId', 'name email role profileImage');

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Session not found'
            });
        }

        const formattedSession = {
            id: session._id,
            doctor: {
                id: session.doctorId._id,
                name: session.doctorId.name,
                email: session.doctorId.email,
                role: session.doctorId.role,
                profileImage: session.doctorId.profileImage
            },
            patient: {
                id: session.patientId._id,
                name: session.patientId.name,
                email: session.patientId.email,
                role: session.patientId.role,
                profileImage: session.patientId.profileImage
            },
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            duration: session.duration,
            type: session.type || 'consultation',
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
            zoomJoinUrl: session.zoomJoinUrl,
            zoomStartUrl: session.zoomStartUrl,
            canStartSession: true // For updateSessionStatus, assume it can start if status is being updated
        };

        res.json({
            success: true,
            message: 'Session status updated successfully',
            data: formattedSession
        });

    } catch (error) {
        console.error('Update session status error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update session status',
            error: error.message
        });
    }
};

// Get sessions for doctor calendar (date range)
exports.getDoctorCalendarSessions = async (req, res) => {
    try {
        const { 
            dateFrom, 
            dateTo, 
            doctorId,
            status 
        } = req.query;

        // Validate required parameters
        if (!dateFrom || !dateTo) {
            return res.status(400).json({
                success: false,
                message: 'dateFrom and dateTo are required parameters'
            });
        }

        // Build match conditions
        const matchConditions = {
            date: {
                $gte: dateFrom,
                $lte: dateTo
            }
        };

        // Add doctor filter if provided
        if (doctorId) {
            matchConditions.doctorId = doctorId;
        }

        // Add status filter if provided
        if (status) {
            matchConditions.status = status;
        }

        

        // First, let's check if sessions exist with these conditions
        const sessionCount = await Session.countDocuments(matchConditions);
        console.log(`Found ${sessionCount} sessions matching conditions`);

        // Get some sample sessions to debug
        const sampleSessions = await Session.find(matchConditions).limit(3);
        console.log('Sample sessions:', sampleSessions.map(s => ({
            id: s._id,
            doctorId: s.doctorId,
            patientId: s.patientId,
            date: s.date,
            startTime: s.startTime
        })));

        // Try a simpler approach - get sessions without aggregation first
        const simpleSessions = await Session.find(matchConditions)
            .populate('patientId', 'name email profileImage')
            .sort({ date: 1, startTime: 1 });

        console.log(`Found ${simpleSessions.length} sessions with populate`);

        // Format the sessions
        const formattedSessions = simpleSessions.map(session => ({
            id: session._id,
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            duration: session.duration,
            status: session.status,
            type: session.type,
            patient: session.patientId ? {
                id: session.patientId._id,
                name: session.patientId.name,
                email: session.patientId.email,
                profileImage: session.patientId.profileImage
            } : {
                id: null,
                name: 'Unknown Patient',
                email: '',
                profileImage: ''
            }
        }));

        console.log(`Formatted ${formattedSessions.length} sessions`);

        res.json({
            success: true,
            message: 'Calendar sessions retrieved successfully',
            data: {
                sessions: formattedSessions,
                filters: {
                    dateFrom,
                    dateTo,
                    doctorId: doctorId || null,
                    status: status || null
                }
            }
        });

    } catch (error) {
        console.error('Get doctor calendar sessions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve calendar sessions',
            error: error.message
        });
    }
};

// Debug endpoint to list all sessions (for testing only)
exports.getAllSessionsDebug = async (req, res) => {
    try {
        const sessions = await Session.find({})
            .populate('doctorId', 'name email profileImage')
            .populate('patientId', 'name email profileImage')
            .sort({ createdAt: -1 })
            .limit(10);

        const formattedSessions = sessions.map(session => ({
            id: session._id,
            doctorId: session.doctorId?._id,
            doctorName: session.doctorId?.name,
            patientId: session.patientId?._id,
            patientName: session.patientId?.name,
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            createdAt: session.createdAt
        }));

        res.json({
            success: true,
            message: 'Debug: All sessions retrieved',
            count: sessions.length,
            data: formattedSessions
        });

    } catch (error) {
        console.error('Debug get all sessions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve sessions',
            error: error.message
        });
    }
};

exports.getSessionsByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    const sessions = await Session.find({ patientId })
      .populate('doctorId', 'name email profileImage')
      .sort({ date: -1 });

    // Check referral status for each session
    const Referral = require('../models/Referral');
    const activeReferral = await Referral.findActiveForPatient(patientId);
    
    const sessionsWithReferralStatus = sessions.map(session => {
      let canStartSession = false;
      
      // Check if referral is verified
      if (activeReferral && activeReferral.status === 'verified') {
        canStartSession = true;
      }
      
      return {
        ...session.toObject(),
        canStartSession
      };
    });

    res.json({ success: true, sessions: sessionsWithReferralStatus });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch sessions', error: err.message });
  }
};


// Get sessions by doctor ID with filters and pagination
exports.getSessionsByDoctorId = async (req, res) => {
    try {
        const { doctorId } = req.params;
        if (!doctorId) {
            return res.status(400).json({ success: false, message: 'doctorId is required' });
        }

        // Filters and pagination from query
        const {
            status,
            type,
            date, // exact date
            dateFrom,
            dateTo,
            patientName,
            page = 1,
            limit = 10,
            sortBy = 'date',
            sortOrder = 'desc'
        } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        const pipeline = [];

        // Step 1: Match doctorId and filters
        const matchStage = { doctorId: new Types.ObjectId(doctorId) };
        if (status) matchStage.status = status;
        if (type) matchStage.type = type;
        if (dateFrom || dateTo) {
            matchStage.date = {};
            if (dateFrom) matchStage.date.$gte = dateFrom;
            if (dateTo) matchStage.date.$lte = dateTo;
        } else if (date) {
            matchStage.date = date;
        }
        pipeline.push({ $match: matchStage });

        // Step 2: Join patient
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'patientId',
                foreignField: '_id',
                as: 'patient'
            }
        });
        pipeline.push({ $unwind: '$patient' });

        // Step 3: Patient name filter
        if (patientName) {
            pipeline.push({ $match: { 'patient.name': { $regex: patientName, $options: 'i' } } });
        }

        // Step 4: Join doctor (for response)
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'doctorId',
                foreignField: '_id',
                as: 'doctor'
            }
        });
        pipeline.push({ $unwind: '$doctor' });

        // Step 5: Sort and paginate
        pipeline.push({ $sort: sort });
        const countPipeline = [...pipeline];
        countPipeline.push({ $count: 'total' });
        pipeline.push({ $skip: skip });
        pipeline.push({ $limit: parseInt(limit) });

        // Step 6: Execute
        const [sessions, totalResult] = await Promise.all([
            Session.aggregate(pipeline),
            Session.aggregate(countPipeline)
        ]);
        const totalSessions = totalResult[0]?.total || 0;
        const totalPages = Math.ceil(totalSessions / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        // Step 7: Format result and check referral verification
        const Referral = require('../models/Referral');
        const formattedSessions = await Promise.all(sessions.map(async session => {
            // Check if the session doctor has verified the patient's referral
            let canStartSession = false;
            try {
                const referral = await Referral.findOne({
                    patient: session.patient._id,
                    status: 'verified',
                    verifiedBy: session.doctor._id // Must be verified by THIS doctor
                });
                canStartSession = !!referral;
            } catch (error) {
                console.error('Error checking referral verification:', error);
                canStartSession = false;
            }

            return {
            id: session._id,
            doctor: {
                id: session.doctor._id,
                name: session.doctor.name,
                email: session.doctor.email,
                role: session.doctor.role,
                profileImage: session.doctor.profileImage
            },
            patient: {
                id: session.patient._id,
                name: session.patient.name,
                email: session.patient.email,
                role: session.patient.role,
                profileImage: session.patient.profileImage
            },
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            duration: session.duration,
            type: session.type || 'consultation',
            createdAt: session.createdAt,
            updatedAt: session.updatedAt,
            zoomJoinUrl: session.zoomJoinUrl,
            zoomStartUrl: session.zoomStartUrl,
                canStartSession: canStartSession
            };
        }));

        res.json({
            success: true,
            message: 'Sessions retrieved successfully',
            data: {
                sessions: formattedSessions,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalSessions,
                    hasNextPage,
                    hasPrevPage,
                    limit: parseInt(limit)
                },
                filters: {
                    status: status || null,
                    type: type || null,
                    date: date || null,
                    dateFrom: dateFrom || null,
                    dateTo: dateTo || null,
                    patientName: patientName || null
                }
            }
        });
    } catch (error) {
        console.error('Get sessions by doctorId error:', error);
        res.status(500).json({ success: false, message: 'Failed to retrieve sessions', error: error.message });
    }
};

// Complete consultation with form data and trigger Medicare receipt generation
exports.completeConsultation = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const {
            consultationDuration,
            actualServiceDate,
            serviceProvided,
            referralConfirmed,
            consultationCompleted,
            clinicalNotes
        } = req.body;

        console.log('Completing consultation for session:', sessionId);
        console.log('Form data:', req.body);

        // Validate required fields
        if (!consultationDuration || consultationDuration < 20) {
            return res.status(400).json({
                success: false,
                message: 'Consultation duration must be at least 20 minutes'
            });
        }

        if (!serviceProvided || !referralConfirmed || !consultationCompleted) {
            return res.status(400).json({
                success: false,
                message: 'All verification checkboxes must be checked'
            });
        }

        // Find the session
        const session = await Session.findById(sessionId)
            .populate('doctorId', 'name email')
            .populate('patientId', 'name email');

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Session not found'
            });
        }

        // Verify session is in progress or scheduled
        if (session.status !== 'in_progress' && session.status !== 'scheduled') {
            return res.status(400).json({
                success: false,
                message: 'Session must be in progress or scheduled to complete'
            });
        }

        // Get current user ID for tracking who completed the form
        const userId = req.user?.id || req.user?._id;

        // Update session with completion data
        session.completionForm = {
            consultationDuration: parseInt(consultationDuration),
            actualServiceDate: actualServiceDate || new Date().toISOString().split('T')[0],
            serviceProvided,
            referralConfirmed,
            consultationCompleted,
            clinicalNotes: clinicalNotes || '',
            completedAt: new Date(),
            completedBy: userId
        };
        
        // Mark session as completed
        session.status = 'completed';
        await session.save();

        console.log('✅ Session completion form saved successfully');

        // Generate Official Service Receipt
        try {
            const officialReceiptController = require('./officialReceiptController');
            await officialReceiptController.generateOfficialServiceReceipt({
                body: {
                    sessionId: session._id,
                    patientId: session.patientId._id,
                    doctorId: session.doctorId._id,
                    consultationDuration: session.completionForm.consultationDuration,
                    serviceDate: session.completionForm.actualServiceDate,
                    clinicalNotes: session.completionForm.clinicalNotes
                }
            }, {
                json: (data) => {
                    console.log('Official service receipt generation response:', data);
                    if (data.receipt) {
                        session.medicareReceiptGenerated = true;
                        session.medicareReceiptId = data.receipt.id;
                        session.receiptIssued = true;
                        session.receiptIssuedAt = new Date();
                        session.save();
                    }
                },
                status: (code) => ({ json: (data) => console.log(`Official receipt generation status ${code}:`, data) })
            });
            console.log('✅ Official Service Receipt generation initiated');
        } catch (receiptError) {
            console.error('❌ Failed to generate Type 2 receipt:', receiptError);
            // Don't fail the whole request if receipt generation fails
        }

        // Format response
        const formattedSession = {
            id: session._id,
            doctor: {
                id: session.doctorId._id,
                name: session.doctorId.name,
                email: session.doctorId.email
            },
            patient: {
                id: session.patientId._id,
                name: session.patientId.name,
                email: session.patientId.email
            },
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            status: session.status,
            duration: session.duration,
            type: session.type || 'consultation',
            completionForm: session.completionForm,
            medicareReceiptGenerated: session.medicareReceiptGenerated,
            createdAt: session.createdAt,
            updatedAt: session.updatedAt
        };

        res.json({
            success: true,
            message: 'Consultation completed successfully. Medicare receipt generation initiated.',
            data: formattedSession
        });

    } catch (error) {
        console.error('Complete consultation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to complete consultation',
            error: error.message
        });
    }
};

exports.getAiAnalysis = async (req, res) => {
    try {
        const { sessionId } = req.params;

        const aiResponse = await AiAnalysis.findOne({ sessionId: sessionId });

        const patient = await NurseSession.findById(sessionId).populate('patientId');

        if (!aiResponse) {
            return res.status(404).json({
                success: false,
                message: 'AI analysis not found'
            });
        }
        
        res.json({
            success: true,
            message: 'AI analysis fetched successfully.',
            data: {
                aiResponse,
                patient
            }
        });

    } catch (error) {
        console.error('Complete consultation error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to complete consultation',
            error: error.message
        });
    }
};

