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
    updateUserProfile,
    getNurseById,
    getNursesList,
    updatePassword
} = require("../controllers/userController");
const { protect, authorize } = require("../middlewares/authMiddleware");
const multer = require('multer');
const path = require('path');

// Multer storage config for profile images
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../../fe/public/images'));
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        cb(null, `profile_${req.params.id}_${Date.now()}${ext}`);
    }
});
const upload = multer({ storage });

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
router.get("/nurse/:id", getNurseById);
router.get("/nurses", getNursesList); // Add this
// Protected user routes (require authentication)
router.post("/logout", protect, logoutUser);

// Add profile route for current user (MUST come before /:id routes)
router.get("/profile", protect, (req, res) => {
    // Set the user ID from the authenticated user
    req.params.id = req.user._id.toString();
    // Call the existing getUserById function
    getUserById(req, res);
});

router.put("/profile", protect, upload.single('profileImage'), (req, res) => {
    // Set the user ID from the authenticated user
    req.params.id = req.user._id.toString();
    // Call the existing updateUserProfile function
    updateUserProfile(req, res);
});
router.put("/change-password2", protect, (req, res) => {
    updatePassword(req, res);
});





// Protected user management routes (admin/staff only)
router.get("/", protect, getAllUsers);
router.get("/filter", protect, filterUsers);
router.get("/role/:role", protect, getUsersByRole);
router.get("/:id", protect, getUserById); // Users can view their own profile
router.put("/:id", protect, upload.single('profileImage'), updateUserProfile);

module.exports = router;
