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
    getUserById
} = require("../controllers/adminController");
const { protectAdmin } = require("../middlewares/authMiddleware");

// Admin authentication routes
router.post("/login", adminLogin);
router.post("/logout", adminLogout);
router.post("/refresh-token", adminRefreshToken);

// Protected admin routes
router.get("/profile", protectAdmin, getAdminProfile);

// Admin user management routes
router.get("/users", protectAdmin, getAllUsers);
router.get("/users/filter", protectAdmin, filterUsers);
router.get("/users/role/:role", protectAdmin, getUsersByRole);
router.get("/users/:id", protectAdmin, getUserById);

module.exports = router; 