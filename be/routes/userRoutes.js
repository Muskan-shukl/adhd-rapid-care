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
    getUsersByRole
} = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");

// Authentication routes
router.post("/signup", registerUser);
router.post("/login", loginUser);
router.post("/refresh-token", refreshToken);
router.post("/logout", logoutUser);

// User management routes (protected)
router.get("/", protect, getAllUsers);
router.get("/filter", protect, filterUsers);
router.get("/role/:role", protect, getUsersByRole);
router.get("/:id", protect, getUserById);

module.exports = router;
