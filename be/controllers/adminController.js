const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/user");
const Session = require('../models/Session');
const PatientProfile = require('../models/PatientProfile');
const Payment = require('../models/Payment');

// Generate Access Token
const generateAccessToken = (adminId) => {
    return jwt.sign(
        { id: adminId, role: 'admin' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '15m' }
    );
};

// Generate Refresh Token
const generateRefreshToken = (adminId) => {
    return jwt.sign(
        { id: adminId },
        process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
        { expiresIn: '7d' }
    );
};

// Admin Login with hardcoded credentials
exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        // Hardcoded admin credentials
        const ADMIN_EMAIL = 'admin@adhdcare.com';
        const ADMIN_PASSWORD = 'admin123';

        // Check credentials
        if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Find or create admin in database
        let admin = await Admin.findOne({ email: ADMIN_EMAIL });
        
        if (!admin) {
            // Create admin if doesn't exist
            admin = await Admin.create({
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD,
                name: 'System Admin'
            });
        }

        // Update last login
        admin.lastLogin = new Date();

        // Generate tokens
        const access_token = generateAccessToken(admin._id);
        const refresh_token = generateRefreshToken(admin._id);

        // Save refresh token
        admin.refreshToken = refresh_token;
        await admin.save();

        res.json({
            admin: {
                id: admin._id,
                email: admin.email,
                name: admin.name,
                lastLogin: admin.lastLogin
            },
            access_token,
            refresh_token,
            message: "Admin login successful"
        });
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get Admin Profile
exports.getAdminProfile = async (req, res) => {
    try {
        const admin = await Admin.findById(req.user.id).select('-password -refreshToken');
        
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        res.json({
            admin: {
                id: admin._id,
                email: admin.email,
                name: admin.name,
                lastLogin: admin.lastLogin,
                createdAt: admin.createdAt
            }
        });
    } catch (error) {
        console.error("Get admin profile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Admin Logout
exports.adminLogout = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (refresh_token) {
            const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
            const admin = await Admin.findById(decoded.id);
            
            if (admin) {
                admin.refreshToken = null;
                await admin.save();
            }
        }

        res.json({ message: "Admin logged out successfully" });
    } catch (error) {
        console.error("Admin logout error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Admin Refresh Token
exports.adminRefreshToken = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(400).json({ message: "Refresh token is required" });
        }

        // Verify refresh token
        const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
        
        // Find admin with this refresh token
        const admin = await Admin.findOne({ 
            _id: decoded.id, 
            refreshToken: refresh_token 
        });

        if (!admin) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        // Generate new access token
        const access_token = generateAccessToken(admin._id);

        res.json({
            access_token,
            message: "Token refreshed successfully"
        });
    } catch (error) {
        console.error("Admin refresh token error:", error);
        res.status(401).json({ message: "Invalid refresh token" });
    }
};

// Admin User Management Functions
exports.getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalUsers = await User.countDocuments();
        const users = await User.find()
            .select('-passwordHash -refreshToken')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            users,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                hasNext: page < Math.ceil(totalUsers / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error("Get all users error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Filter users based on various criteria
exports.filterUsers = async (req, res) => {
    try {
        const {
            role,
            email,
            emailVerified,
            startDate,
            endDate,
            lastLoginAfter,
            lastLoginBefore,
            timezone,
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter = {};

        if (role) {
            filter.role = role;
        }

        if (email) {
            filter.email = { $regex: email, $options: 'i' }; // Case-insensitive search
        }

        if (emailVerified !== undefined) {
            filter.emailVerified = emailVerified === 'true';
        }

        if (timezone) {
            filter.timezone = timezone;
        }

        // Date range filter for user creation
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) {
                filter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                filter.createdAt.$lte = new Date(endDate);
            }
        }

        // Last login date range filter
        if (lastLoginAfter || lastLoginBefore) {
            filter.lastLogin = {};
            if (lastLoginAfter) {
                filter.lastLogin.$gte = new Date(lastLoginAfter);
            }
            if (lastLoginBefore) {
                filter.lastLogin.$lte = new Date(lastLoginBefore);
            }
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Sort configuration
        const sortConfig = {};
        sortConfig[sortBy] = sortOrder === 'asc' ? 1 : -1;

        // Get total count for pagination
        const totalUsers = await User.countDocuments(filter);

        // Get filtered users
        const users = await User.find(filter, {
            passwordHash: 0,
            refreshToken: 0
        })
        .sort(sortConfig)
        .skip(skip)
        .limit(parseInt(limit));

        const totalPages = Math.ceil(totalUsers / parseInt(limit));

        res.json({
            users,
            filter: {
                role,
                email,
                emailVerified,
                startDate,
                endDate,
                lastLoginAfter,
                lastLoginBefore,
                timezone
            },
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalUsers,
                hasNextPage: parseInt(page) < totalPages,
                hasPrevPage: parseInt(page) > 1
            },
            sort: {
                sortBy,
                sortOrder
            }
        });
    } catch (error) {
        console.error("Filter users error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getUsersByRole = async (req, res) => {
    try {
        const { role } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalUsers = await User.countDocuments({ role });
        const users = await User.find({ role })
            .select('-passwordHash -refreshToken')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.json({
            users,
            pagination: {
                totalUsers,
                currentPage: page,
                totalPages: Math.ceil(totalUsers / limit),
                hasNext: page < Math.ceil(totalUsers / limit),
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error("Get users by role error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id).select('-passwordHash -refreshToken');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user });
    } catch (error) {
        console.error("Get user by ID error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Admin Dashboard Statistics
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        const todayStr = today.toISOString().slice(0, 10); // 'YYYY-MM-DD'

        // 1. Total Patients
        const totalPatients = await PatientProfile.countDocuments();

        // 2. Sessions Today
        const sessionsToday = await Session.countDocuments({ date: todayStr });

        // 3. Active Subscriptions (active patients)
        const activeSubscriptions = await PatientProfile.countDocuments({ status: 'active' });

        // 4. Monthly Revenue (sum of completed payments in current month)
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
        const payments = await Payment.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: { $gte: firstDayOfMonth, $lte: lastDayOfMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amountCents" }
                }
            }
        ]);
        const monthlyRevenue = payments.length > 0 ? payments[0].total / 100 : 0;

        res.json({
            totalPatients,
            sessionsToday,
            activeSubscriptions,
            monthlyRevenue
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get 5 most recent sessions
exports.getRecentSessions = async (req, res) => {
    try {
        const sessions = await Session.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate({
                path: 'patientId',
                select: 'name profileImage'
            });
        const formatted = sessions.map(session => ({
            name: session.patientId?.name || 'Unknown',
            image: session.patientId?.profileImage || null,
            type: session.type,
            date: session.date,
            status: session.status
        }));
        res.json({ recentSessions: formatted });
    } catch (error) {
        console.error('Get recent sessions error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get 5 most recent payments
exports.getRecentPayments = async (req, res) => {
    try {
        const payments = await Payment.find({})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate({
                path: 'patient',
                select: 'name email user',
                populate: {
                    path: 'user',
                    select: 'profileImage'
                }
            });
        const formatted = payments.map(payment => ({
            date: payment.createdAt.toISOString().slice(0, 10),
            patient: payment.patient?.name || 'Unknown',
            amount: (payment.amountCents / 100).toFixed(2),
            status: payment.status
        }));
        res.json({ recentPayments: formatted });
    } catch (error) {
        console.error('Get recent payments error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get weekly sessions (Mon-Sun of current week)
exports.getWeeklySessions = async (req, res) => {
    try {
        const today = new Date();
        // Get Monday of current week
        const dayOfWeek = today.getDay(); // 0 (Sun) - 6 (Sat)
        const monday = new Date(today);
        monday.setDate(today.getDate() - ((dayOfWeek + 6) % 7));
        monday.setHours(0, 0, 0, 0);
        // Get Sunday of current week
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        sunday.setHours(23, 59, 59, 999);

        // Prepare date strings for each day
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(monday);
            d.setDate(monday.getDate() + i);
            days.push(d.toISOString().slice(0, 10));
        }
        // Query sessions for each day
        const sessionCounts = await Promise.all(days.map(async (dateStr) => {
            const count = await Session.countDocuments({ date: dateStr });
            return count;
        }));
        // Format response
        const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const weeklySessions = weekDays.map((day, idx) => ({ day, count: sessionCounts[idx] }));
        res.json({ weeklySessions });
    } catch (error) {
        console.error('Get weekly sessions error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Performance Overview for Dashboard
exports.getPerformanceOverview = async (req, res) => {
  try {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    // Live Sessions (status: 'live')
    const liveSessions = await Session.countDocuments({ status: 'live' });

    // Queue (status: 'scheduled')
    const queue = await Session.countDocuments({ status: 'scheduled' });

    // Completed (status: 'completed')
    const completed = await Session.countDocuments({ status: 'completed' });

    // Revenue (today, from completed payments)
    const payments = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: {
            $gte: new Date(todayStr + "T00:00:00.000Z"),
            $lte: new Date(todayStr + "T23:59:59.999Z")
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amountCents" }
        }
      }
    ]);
    const revenue = payments.length > 0 ? payments[0].total / 100 : 0;

    // Dummy values for progress bars (replace with real logic if needed)
    const dailyTarget = 78;
    const patientSatisfaction = 94;

    res.json({
      liveSessions,
      queue,
      completed,
      revenue,
      dailyTarget,
      patientSatisfaction
    });
  } catch (error) {
    console.error("Performance overview error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Payment Summary Cards API
exports.getPaymentSummary = async (req, res) => {
  try {
    // Current period: this month
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // Previous period: last month
    const prevFirstDay = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevLastDay = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    // Helper for aggregation
    const getStats = async (start, end) => {
      const completedPayments = await Payment.find({
        status: 'completed',
        createdAt: { $gte: start, $lte: end }
      });
      const failedPayments = await Payment.countDocuments({
        status: 'failed',
        createdAt: { $gte: start, $lte: end }
      });
      const refunds = await Payment.countDocuments({
        status: 'refunded',
        createdAt: { $gte: start, $lte: end }
      });
      const totalRevenue = completedPayments.reduce((sum, p) => sum + (p.amountCents || 0), 0) / 100;
      return {
        totalRevenue,
        totalTransactions: completedPayments.length,
        failedPayments,
        refunds
      };
    };

    const current = await getStats(firstDay, lastDay);
    const previous = await getStats(prevFirstDay, prevLastDay);

    // Calculate % change
    function percentChange(current, previous) {
      if (previous === 0) return current === 0 ? 0 : 100;
      return ((current - previous) / previous * 100).toFixed(2);
    }

    res.json({
      totalRevenue: current.totalRevenue,
      totalRevenueChange: percentChange(current.totalRevenue, previous.totalRevenue),
      totalTransactions: current.totalTransactions,
      totalTransactionsChange: percentChange(current.totalTransactions, previous.totalTransactions),
      failedPayments: current.failedPayments,
      failedPaymentsChange: percentChange(current.failedPayments, previous.failedPayments),
      refunds: current.refunds,
      refundsChange: percentChange(current.refunds, previous.refunds)
    });
  } catch (error) {
    console.error("Payment summary error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Recent Payments Detailed List for Dashboard
exports.getRecentPaymentsDetailed = async (req, res) => {
  try {
    // Parse query params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.search || '';
    const startDate = req.query.startDate ? new Date(req.query.startDate) : null;
    const endDate = req.query.endDate ? new Date(req.query.endDate) : null;
    const status = req.query.status;
    const type = req.query.type;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = startDate;
      if (endDate) {
        // Set endDate to end of day
        endDate.setHours(23, 59, 59, 999);
        query.createdAt.$lte = endDate;
      }
    }

    // For search by name/email, we need to look up PatientProfile
    let patientIds = null;
    if (search) {
      const patientProfiles = await require('../models/PatientProfile').find({
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      }).select('_id');
      patientIds = patientProfiles.map(p => p._id);
      query.patient = { $in: patientIds };
    }

    // Get total count for pagination
    const total = await require('../models/Payment').countDocuments(query);

    // Get paginated payments
    const payments = await require('../models/Payment').find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({
        path: 'patient',
        select: 'name email user',
        populate: {
          path: 'user',
          select: 'profileImage'
        }
      });

    // Format the response
    const formatted = payments.map(payment => ({
      patient: {
        name: payment.patient?.name || 'Unknown',
        email: payment.patient?.email || '',
        image: payment.patient?.user?.profileImage || null
      },
      type: payment.type || 'Consultation',
      amount: payment.amountCents ? (payment.amountCents / 100).toFixed(2) : '0.00',
      currency: payment.currency || 'AUD',
      method: payment.method || 'Stripe',
      status: payment.status,
      date: payment.createdAt,
      _id: payment._id
    }));

    res.json({
      payments: formatted,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get recent payments detailed error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin Sessions with filters and pagination
exports.getAdminSessions = async (req, res) => {
    try {
        const {
            patientName,
            doctorId,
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

        console.log('Admin sessions - Received query parameters:', req.query); // Debug log
        console.log('Admin sessions - Date parameters:', { dateFrom, dateTo, date }); // Debug log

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
            console.log('Admin sessions - Date filter applied:', matchStage.date); // Debug log
        } else if (date) {
            matchStage.date = date; // exact match if no range
            console.log('Admin sessions - Single date filter applied:', matchStage.date); // Debug log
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

        // Step 4: Name and ID search
        const nameFilters = [];
        if (patientName) nameFilters.push({ 'patient.name': { $regex: patientName, $options: 'i' } });
        if (doctorId) {
            // Convert string ID to ObjectId if it's a valid ObjectId
            const mongoose = require('mongoose');
            if (mongoose.Types.ObjectId.isValid(doctorId)) {
                nameFilters.push({ 'doctorId': new mongoose.Types.ObjectId(doctorId) });
            }
        }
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

        // Step 7: Format result
        const formattedSessions = sessions.map(session => ({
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
            updatedAt: session.updatedAt
        }));

        res.json({
            success: true,
            message: 'Admin sessions retrieved successfully',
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
                    doctorId: doctorId || null,
                    status: status || null,
                    type: type || null,
                    date: date || null,
                    dateFrom: dateFrom || null,
                    dateTo: dateTo || null
                }
            }
        });

    } catch (error) {
        console.error('Admin getSessions error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve admin sessions',
            error: error.message
        });
    }
}; 