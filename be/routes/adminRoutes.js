const express = require("express");
const router = express.Router();
const { 
    adminLogin, 
    getAdminProfile, 
    adminLogout,
    adminRefreshToken,
    getAllUsers,
    filterUsers,
    getUsersByRole,
    getUserById,
    getDashboardStats,
    getRecentSessions,
    getRecentPayments,
    getWeeklySessions,
    getPerformanceOverview,
    getPaymentSummary,
    getRecentPaymentsDetailed,
    getAdminSessions,
    getTraineNurseInfo,
    getNurseProfile
} = require("../controllers/adminController");
const { protectAdmin, authorize } = require("../middlewares/authMiddleware");

// Public admin authentication routes
router.post("/login", adminLogin);
router.post("/refresh-token", adminRefreshToken);

// Protected admin routes (admin only)
router.post("/logout", protectAdmin, adminLogout);
router.get("/profile", protectAdmin, getAdminProfile);

// Protected admin user management routes (admin only)
router.get("/users", protectAdmin, getAllUsers);
router.get("/nurse-training-info",  getTraineNurseInfo);
router.get("/users/filter", protectAdmin, filterUsers);
router.get("/users/role/:role", protectAdmin, getUsersByRole);
router.get("/users/:id", protectAdmin, getUserById);



// Admin Dashboard Statistics
router.get('/dashboard/stats', protectAdmin, getDashboardStats);
// Recent Sessions and Payments
router.get('/dashboard/recent-sessions', protectAdmin, getRecentSessions);
router.get('/dashboard/recent-payments', protectAdmin, getRecentPayments);
router.get('/dashboard/weekly-sessions', protectAdmin, getWeeklySessions);

// Performance Overview
router.get('/dashboard/performance-overview', protectAdmin, getPerformanceOverview);

// Payment Dashboard APIs
router.get('/dashboard/payment-summary', protectAdmin, getPaymentSummary);
router.get('/dashboard/recent-payments-detailed', protectAdmin, getRecentPaymentsDetailed);

// Admin Sessions with filters and pagination
router.get('/sessions', protectAdmin, getAdminSessions);

// Get nurse profile details
router.get('/nurse/:nurseId/profile', protectAdmin, getNurseProfile);

module.exports = router; 