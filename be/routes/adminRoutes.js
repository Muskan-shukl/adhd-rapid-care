const express = require("express");
const router = express.Router();
const { 
    adminLogin, 
    getAdminProfile, 
    adminLogout 
} = require("../controllers/adminController");
const { protect } = require("../middlewares/authMiddleware");

// Admin authentication routes
router.post("/login", adminLogin);
router.post("/logout", adminLogout);

// Protected admin routes
router.get("/profile", protect, getAdminProfile);

module.exports = router; 