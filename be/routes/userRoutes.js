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

// Doctor specific routes (public - must be before protected routes)
router.get("/doctors", getDoctorsList);
router.get("/doctors/:id", getDoctorById);

// User management routes (unprotected)
router.get("/", getAllUsers);
router.get("/filter", filterUsers);
router.get("/role/:role", getUsersByRole);
router.get("/:id", getUserById);

module.exports = router;
