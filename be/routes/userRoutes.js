const express = require("express");
const router = express.Router();
const { 
    registerUser, 
    loginUser, 
    refreshToken, 
    logoutUser, 
    getAllUsers,
    filterUsers,
    getUserById,
    getUsersByRole,
    forgotPassword,
    resetPassword,
    verifyResetToken,
    checkEmailExists,
    testEmail
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

// Authentication routes
router.post("/signup", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshToken);
router.post("/logout", logoutUser);

// Password reset routes (public)
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-reset-token", verifyResetToken);
router.post("/check-email", checkEmailExists);
router.post("/test-email", testEmail);

// User management routes (protected)
router.get("/", protect, getAllUsers);
router.get("/filter", protect, filterUsers);
router.get("/role/:role", protect, getUsersByRole);
router.get("/:id", protect, getUserById);

module.exports = router;
