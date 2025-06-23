const Session = require('../models/Session');
const User = require('../models/user');

// Get all sessions with filtering
exports.getSessions = async (req, res) => {
    try {
        const {
            status,
            type,
            dateFrom,
            dateTo,
            doctorId,
            patientId,
            page = 1,
            limit = 10,
            sortBy = 'date',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter = {};

        // Status filter
        if (status) {
            filter.status = status;
        }

        // Type filter (if you have a type field in your session model)
        if (type) {
            filter.type = type;
        }

        // Date range filter
        if (dateFrom || dateTo) {
            filter.date = {};
            if (dateFrom) {
                filter.date.$gte = dateFrom;
            }
            if (dateTo) {
                filter.date.$lte = dateTo;
            }
        }

        // Doctor filter
        if (doctorId) {
            filter.doctorId = doctorId;
        }

        // Patient filter
        if (patientId) {
            filter.patientId = patientId;
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        // Get total count for pagination
        const totalSessions = await Session.countDocuments(filter);

        // Get sessions with population
        const sessions = await Session.find(filter)
            .populate('doctorId', 'name email role profileImage')
            .populate('patientId', 'name email role profileImage')
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        // Calculate pagination info
        const totalPages = Math.ceil(totalSessions / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        // Format response
        const formattedSessions = sessions.map(session => ({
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
            type: session.type || 'consultation', // Default type if not specified
            createdAt: session.createdAt,
            updatedAt: session.updatedAt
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
                    dateFrom: dateFrom || null,
                    dateTo: dateTo || null,
                    doctorId: doctorId || null,
                    patientId: patientId || null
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

        const session = await Session.findById(id)
            .populate('doctorId', 'name email role profileImage')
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
            updatedAt: session.updatedAt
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

// Get session statistics
exports.getSessionStats = async (req, res) => {
    try {
        const { dateFrom, dateTo } = req.query;

        // Build date filter
        const dateFilter = {};
        if (dateFrom || dateTo) {
            dateFilter.date = {};
            if (dateFrom) dateFilter.date.$gte = dateFrom;
            if (dateTo) dateFilter.date.$lte = dateTo;
        }

        // Get statistics
        const totalSessions = await Session.countDocuments(dateFilter);
        const scheduledSessions = await Session.countDocuments({ ...dateFilter, status: 'scheduled' });
        const completedSessions = await Session.countDocuments({ ...dateFilter, status: 'completed' });
        const cancelledSessions = await Session.countDocuments({ ...dateFilter, status: 'cancelled' });

        // Get sessions by type
        const sessionsByType = await Session.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Get sessions by status
        const sessionsByStatus = await Session.aggregate([
            { $match: dateFilter },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            success: true,
            message: 'Session statistics retrieved successfully',
            data: {
                total: totalSessions,
                byStatus: {
                    scheduled: scheduledSessions,
                    completed: completedSessions,
                    cancelled: cancelledSessions
                },
                byType: sessionsByType.reduce((acc, item) => {
                    acc[item._id || 'consultation'] = item.count;
                    return acc;
                }, {}),
                breakdown: {
                    byStatus: sessionsByStatus,
                    byType: sessionsByType
                }
            }
        });

    } catch (error) {
        console.error('Get session stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve session statistics',
            error: error.message
        });
    }
}; 