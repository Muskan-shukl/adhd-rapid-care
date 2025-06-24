const express = require("express");
const router = express.Router();
const { 
    createPatientProfile,
    getPatientProfile,
    getAllPatientProfiles,
    getPatientAssignedPsychiatrist,
    assignPsychiatrist,
    getPatientsForDoctor
} = require("../controllers/patientController");
const { protect } = require("../middlewares/authMiddleware");

// Protected patient profile routes (authentication required)
router.post("/profile", protect, createPatientProfile); // Create/update patient profile
router.get("/profile/:userId", protect, getPatientProfile); // Get patient profile by user ID
router.get("/profiles", protect, getAllPatientProfiles); // Get all patient profiles (staff only)

// Protected psychiatrist assignment routes (medical staff only)
router.get("/:patientId/assigned-psychiatrist", protect, getPatientAssignedPsychiatrist); // Get patient's assigned psychiatrist
router.put("/:patientId/assign-psychiatrist", protect, assignPsychiatrist); // Assign psychiatrist to patient (admin/nurse only)

router.get('/doctor/:doctorId', protect, getPatientsForDoctor);

module.exports = router;