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
    getDoctorsList,
    getDoctorById,
    forgotPassword,
    resetPassword,
    verifyResetToken,
    checkEmailExists,
    testEmail,
    googleAuth,
  
} = require("../controllers/userController");
const { protect, authorize } = require("../middlewares/authMiddleware");

// Public authentication routes (no protection needed)
router.post("/signup", registerUser);
router.post("/login", loginUser);
router.post("/google-auth", googleAuth);
router.post("/refresh-token", refreshToken);



// Public password reset routes (no protection needed)
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/verify-reset-token", verifyResetToken);
router.post("/check-email", checkEmailExists);
router.post("/test-email", testEmail);

// Public doctor routes for browsing (no protection needed)
router.get("/doctors", getDoctorsList);
router.get("/doctors/:id", getDoctorById);

// Protected user routes (require authentication)
router.post("/logout", protect, logoutUser);

// Protected user management routes (admin/staff only)
router.get("/", protect, getAllUsers);
router.get("/filter", protect, filterUsers);
router.get("/role/:role", protect, getUsersByRole);
router.get("/:id", protect, getUserById); // Users can view their own profile

module.exports = router;
