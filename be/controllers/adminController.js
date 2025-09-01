const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/user");
const Session = require('../models/Session');
const PatientProfile = require('../models/PatientProfile');
const Payment = require('../models/Payment');
const NurseSession = require('../models/NurseSession'); // Added NurseSession import
const { getNurseCourseInfo} = require("./courseController")
const CourseSubscription = require("../models/CourseSubscription");

const mongoose = require('mongoose');


// getNurseCourseInfo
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



          const modifiedUsers = await Promise.all(
              users.map(async (i) => {
                if (i.role === 'nurse') {
                  const courseInfo = await getNurseCourseInfo(i._id);
                  return { ...i, courseInfo };
                }
                return i;
              })
            );
            

        res.json({
            users:modifiedUsers,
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

// GET /admin/nurses/training-info
exports.getTraineNurseInfo = async (req, res) => {
  try {
    const [result] = await CourseSubscription.aggregate([
      { $lookup: { from: 'users', localField: 'userId', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $match: { 'user.role': 'nurse' } },
      {
        $facet: {
          trainedCount: [
            { $match: { isCompleted: true } },
            { $count: 'count' }
          ],
          inTraining: [
            { $match: { isCompleted: false } },
            {
              $project: {
                _id: 0,
                userId: 1,
                courseId: 1,
                isCompleted: 1,
                completedModules: {
                  $size: {
                    $filter: {
                      input: { $ifNull: ['$progress', []] },
                      as: 'p',
                      cond: { $eq: ['$$p.status', 'completed'] }
                    }
                  }
                },
                totalModules: { $size: { $ifNull: ['$progress', []] } },
                user: {
                  _id: '$user._id',
                  name: { $ifNull: ['$user.name', ''] },
                  email: '$user.email',
                  lastLogin: '$user.lastLogin'
                }
              }
            }
          ]
        }
      }
    ]);

    const trainedCount = (result.trainedCount[0] && result.trainedCount[0].count) || 0;
    const inTraining = result.inTraining || [];

    return res.status(200).json({
      trainedCount,
      inTrainingCount: inTraining.length,
      inTraining
    });
  } catch (err) {
    return res.status(500).json({ error: 'SERVER_ERROR' });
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

// Get dashboard stats
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

        // Get total patients
        const totalPatients = await PatientProfile.countDocuments();

        // Get today's nurse sessions
    const sessionsToday = await NurseSession.countDocuments({
      date: {
        $gte: startOfToday,
        $lte: endOfToday
      }
    });

    // Get active subscriptions
    const activeSubscriptions = await PatientProfile.countDocuments({
      status: 'active'
    });

    // Get monthly revenue
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const payments = await Payment.aggregate([
            {
                $match: {
                    status: 'completed',
                    createdAt: { $gte: startOfMonth }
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
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};

// Get recent sessions
exports.getRecentSessions = async (req, res) => {
  try {
    const limit = 5;

    // Get recent nurse sessions
    const nurseSessions = await NurseSession.find()
      .populate('nurseId', 'name email profileImage')
      .populate({
        path: 'patientId',
        populate: {
          path: 'user',
          select: 'name email profileImage'
        }
      })
      .sort({ date: -1, startTime: -1 })
      .limit(limit);

    // Format sessions with safe property access
    const formattedSessions = nurseSessions
      .filter(session => session.patientId && session.nurseId) // Filter out sessions with missing references
      .map(session => {
        // Safely access nested properties with fallbacks
        const patientName = session.patientId?.user?.name || 'Unknown Patient';
        const patientEmail = session.patientId?.user?.email || 'No email';
        const patientImage = session.patientId?.user?.profileImage || session.patientId?.profileImage || null;
        const nurseName = session.nurseId?.name || 'Unknown Nurse';

        return {
     _id: session._id,
      date: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      status: session.status,
      type: 'Nurse Session',
      name: patientName,
      email: patientEmail,
        profileImage: patientImage,
      provider: {
        name: nurseName,
        role: 'nurse'
      }
        };
    });

    res.json(formattedSessions);
  } catch (error) {
    console.error('Error fetching recent sessions:', error);
    res.status(500).json({ error: 'Failed to fetch recent sessions' });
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

// Get weekly sessions
exports.getWeeklySessions = async (req, res) => {
  try {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start from Sunday
    startOfWeek.setHours(0, 0, 0, 0);

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyData = [];

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(startOfWeek);
      currentDate.setDate(startOfWeek.getDate() + i);
      const nextDate = new Date(currentDate);
      nextDate.setDate(currentDate.getDate() + 1);

      // Get nurse sessions for this day
      const count = await NurseSession.countDocuments({
        date: {
          $gte: currentDate,
          $lt: nextDate
        }
      });

      weeklyData.push({
        day: days[i],
        count,
        date: currentDate.toISOString().split('T')[0]
      });
    }

    res.json(weeklyData);
  } catch (error) {
    console.error('Error fetching weekly sessions:', error);
    res.status(500).json({ error: 'Failed to fetch weekly sessions' });
  }
};

// Performance Overview for Dashboard
exports.getPerformanceOverview = async (req, res) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

    // Get live sessions (in_progress)
    const liveSessions = await NurseSession.countDocuments({
      status: 'in_progress',
      date: {
        $gte: startOfToday,
        $lte: endOfToday
      }
    });

    // Get queue (scheduled)
    const queue = await NurseSession.countDocuments({
      status: 'scheduled',
      date: {
        $gte: startOfToday,
        $lte: endOfToday
      }
    });

    // Get completed sessions
    const completed = await NurseSession.countDocuments({
      status: 'completed',
      date: {
        $gte: startOfToday,
        $lte: endOfToday
      }
    });

    // Get today's revenue
    const payments = await Payment.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: {
            $gte: startOfToday,
            $lte: endOfToday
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

    // Calculate daily target percentage
    const totalSessions = liveSessions + queue + completed;
    const targetSessions = 20; // Example target
    const dailyTarget = Math.min(Math.round((completed / targetSessions) * 100), 100);

    // Calculate patient satisfaction (example)
    const patientSatisfaction = 94; // This should be calculated based on actual feedback

    res.json({
      liveSessions,
      queue,
      completed,
      revenue,
      dailyTarget,
      patientSatisfaction
    });
  } catch (error) {
    console.error('Error fetching performance overview:', error);
    res.status(500).json({ error: 'Failed to fetch performance overview' });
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
      const pendingPayments = await Payment.countDocuments({
        status: 'pending',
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
        pendingPayments,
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
      pendingPayments: current.pendingPayments,
      pendingPaymentsChange: percentChange(current.pendingPayments, previous.pendingPayments),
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
    // Only set status if provided, otherwise show all statuses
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
            nurseId,
            status,
            sessionType,
            date,
            dateFrom,
            dateTo,
            page = 1,
            limit = 9,
            sortBy = 'scheduledAt',
            sortOrder = 'desc'
        } = req.query;

        console.log('Admin sessions - Received query parameters:', req.query);

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        const pipeline = [];

        // Step 1: Match basic filters
        const matchStage = {};
        
        // Status filter
        if (status) matchStage.status = status;
        
        // Session type filter
        if (sessionType) {
            const validTypes = ['monthly_checkin', 'weekly_checkin', 'follow_up', 'emergency', 'initial'];
            if (validTypes.includes(sessionType)) {
                matchStage.sessionType = sessionType;
            }
        }

        // Date filter logic
        if (dateFrom || dateTo) {
            matchStage.scheduledAt = {};
            if (dateFrom) matchStage.scheduledAt.$gte = new Date(dateFrom);
            if (dateTo) {
                const endDate = new Date(dateTo);
                endDate.setHours(23, 59, 59, 999);
                matchStage.scheduledAt.$lte = endDate;
            }
        } else if (date) {
            const startDate = new Date(date);
            startDate.setHours(0, 0, 0, 0);
            const endDate = new Date(date);
            endDate.setHours(23, 59, 59, 999);
            matchStage.scheduledAt = {
                $gte: startDate,
                $lte: endDate
            };
        }

        pipeline.push({ $match: matchStage });

        // Get session stats
        const stats = await Promise.all([
            NurseSession.countDocuments({ ...matchStage, status: 'scheduled' }),
            NurseSession.countDocuments({ ...matchStage, status: 'in_progress' }),
            NurseSession.countDocuments({ ...matchStage, status: 'completed' }),
            NurseSession.countDocuments({ ...matchStage, status: 'cancelled' }),
            NurseSession.countDocuments({ ...matchStage, status: 'missed' })
        ]);

        // Step 2: Join nurse
        pipeline.push({
            $lookup: {
                from: 'users',
                localField: 'nurseId',
                foreignField: '_id',
                as: 'nurse'
            }
        });
        pipeline.push({ $unwind: '$nurse' });

        // Step 3: Join patient
        pipeline.push({
            $lookup: {
                from: 'patientprofiles',
                localField: 'patientId',
                foreignField: '_id',
                as: 'patient'
            }
        });
        pipeline.push({ $unwind: '$patient' });

        // Step 4: Name and ID search
        const nameFilters = [];
        if (patientName) nameFilters.push({ 'patient.name': { $regex: patientName, $options: 'i' } });
        if (nurseId && mongoose.Types.ObjectId.isValid(nurseId)) {
            nameFilters.push({ 'nurseId': new mongoose.Types.ObjectId(nurseId) });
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

        // Get stats for the current filter set
        const statsQuery = { ...matchStage };
        if (nameFilters.length > 0) {
            Object.assign(statsQuery, { $and: nameFilters });
        }

        // Execute all queries
        const [sessions, totalResult] = await Promise.all([
            NurseSession.aggregate(pipeline),
            NurseSession.aggregate(countPipeline)
        ]);

        const totalSessions = totalResult[0]?.total || 0;
        const totalPages = Math.ceil(totalSessions / parseInt(limit));
        const hasNextPage = parseInt(page) < totalPages;
        const hasPrevPage = parseInt(page) > 1;

        // Format sessions with proper date formatting
        const formattedSessions = sessions.map(session => {
            // Format the date
            const sessionDate = new Date(session.scheduledAt || session.date);
            const formattedDate = sessionDate.toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });

            return {
                id: session._id,
                doctor: { // Keep as doctor for frontend compatibility
                    id: session.nurse._id,
                    name: session.nurse.name,
                    email: session.nurse.email,
                    role: session.nurse.role,
                    profileImage: session.nurse.profileImage || ''
                },
                patient: {
                    id: session.patient._id,
                    name: session.patient.name,
                    email: session.patient.email,
                    role: 'patient',
                    profileImage: session.patient.profileImage || ''
                },
                date: formattedDate,
                startTime: session.startTime,
                endTime: session.endTime,
                status: session.status,
                duration: session.durationMinutes,
                type: session.sessionType, // Use sessionType consistently
                sessionMode: session.sessionMode,
                monthlyAssessmentCompleted: session.monthlyAssessmentCompleted,
                escalationNeeded: session.escalationNeeded,
                escalationReason: session.escalationReason,
                createdAt: session.createdAt,
                updatedAt: session.updatedAt,
                rawDate: session.scheduledAt || session.date
            };
        });

        res.json({
            success: true,
            data: {
                sessions: formattedSessions,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalItems: totalSessions,
                    hasNextPage,
                    hasPrevPage,
                    limit: parseInt(limit)
                },
                stats: {
                    scheduled: stats[0],
                    inProgress: stats[1],
                    completed: stats[2],
                    cancelled: stats[3],
                    missed: stats[4]
                }
            }
        });

    } catch (error) {
        console.error('Error in getAdminSessions:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching admin sessions',
            error: error.message
        });
    }
};

// Get session statistics
exports.getSessionStats = async (req, res) => {
    try {
        const stats = await Promise.all([
            NurseSession.countDocuments({ status: 'scheduled' }),
            NurseSession.countDocuments({ status: 'in_progress' }),
            NurseSession.countDocuments({ status: 'completed' }),
            NurseSession.countDocuments({ status: 'cancelled' }),
            NurseSession.countDocuments({ status: 'missed' })
        ]);

        res.json({
            success: true,
            data: {
                stats: {
                    scheduled: stats[0],
                    inProgress: stats[1],
                    completed: stats[2],
                    cancelled: stats[3],
                    missed: stats[4]
                }
            }
        });
    } catch (error) {
        console.error('Error getting session stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching session statistics',
            error: error.message
        });
    }
};

// Get nurse profile details
exports.getNurseProfile = async (req, res) => {
    try {
        const { nurseId } = req.params;
        console.log('🔄 Admin Controller - Getting nurse profile for ID:', nurseId);
        
        // Find the nurse user
        const nurse = await User.findById(nurseId).select('-passwordHash -refreshToken');
        console.log('👤 Found nurse user:', nurse ? nurse.name : 'Not found');
        if (!nurse) {
            console.log('❌ Nurse not found in database');
            return res.status(404).json({ 
                success: false, 
                message: 'Nurse not found' 
            });
        }

        // Find the nurse profile with all details
        const NurseProfile = require('../models/NurseProfile');
        const nurseProfile = await NurseProfile.findOne({ user: nurseId });
        console.log('📋 Found nurse profile:', nurseProfile ? 'Yes' : 'No');

        // Get course information
        const courseInfo = await getNurseCourseInfo(nurseId);
        console.log('📚 Found course info:', courseInfo ? 'Yes' : 'No');

        const responseData = {
            success: true,
            data: {
                nurse: {
                    _id: nurse._id,
                    name: nurse.name,
                    email: nurse.email,
                    role: nurse.role,
                    profileImage: nurse.profileImage,
                    lastLogin: nurse.lastLogin,
                    createdAt: nurse.createdAt,
                    emailVerified: nurse.emailVerified,
                    timezone: nurse.timezone
                },
                profile: nurseProfile ? {
                    _id: nurseProfile._id,
                    user: nurseProfile.user,
                    ahpraNumber: nurseProfile.ahpraNumber,
                    otherQualifications: nurseProfile.otherQualifications,
                    address: nurseProfile.address,
                    phone: nurseProfile.phone,
                    dateOfBirth: nurseProfile.dateOfBirth,
                    bankDetails: nurseProfile.bankDetails,
                    createdAt: nurseProfile.createdAt,
                    updatedAt: nurseProfile.updatedAt
                } : {},
                courseInfo: courseInfo || {}
            }
        };

        console.log('✅ Sending response data:', JSON.stringify(responseData, null, 2));
        res.json(responseData);

    } catch (error) {
        console.error('Error getting nurse profile:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching nurse profile',
            error: error.message
        });
    }
};

// Test function for recent sessions debugging
exports.testRecentSessions = async (req, res) => {
    try {
        console.log('🧪 Testing recent sessions endpoint...');
        
        // Test database connection
        if (!NurseSession) {
            console.error('❌ NurseSession model not available');
            return res.status(500).json({ error: 'NurseSession model not available' });
        }
        
        // Test basic query
        const totalSessions = await NurseSession.countDocuments();
        console.log(`📊 Total sessions in database: ${totalSessions}`);
        
        // Test population
        const testSession = await NurseSession.findOne()
            .populate('nurseId', 'name email')
            .populate('patientId', 'name email');
            
        if (testSession) {
            console.log('✅ Test session found:', {
                id: testSession._id,
                nurse: testSession.nurseId,
                patient: testSession.patientId
            });
        }
        
        res.json({
            success: true,
            message: 'Recent sessions test completed',
            totalSessions,
            testSession: testSession ? {
                id: testSession._id,
                nurse: testSession.nurseId,
                patient: testSession.patientId
            } : null
        });
        
    } catch (error) {
        console.error('❌ Test recent sessions error:', error);
        res.status(500).json({
            success: false,
            message: 'Test failed',
            error: error.message
        });
    }
};