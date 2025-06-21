const express = require("express");
const router = express.Router();
const { 
    createPatientProfile,
    getPatientProfile,
    getAllPatientProfiles,
    getPatientAssignedPsychiatrist,
    assignPsychiatrist,
   
} = require("../controllers/patientController");

// Patient profile routes (no authentication required)
router.post("/profile", createPatientProfile); // Create/update patient profile
router.get("/profile/:userId", getPatientProfile); // Get patient profile by user ID
router.get("/profiles", getAllPatientProfiles); // Get all patient profiles

// Psychiatrist assignment routes
router.get("/:patientId/assigned-psychiatrist", getPatientAssignedPsychiatrist); // Get patient's assigned psychiatrist
router.put("/:patientId/assign-psychiatrist", assignPsychiatrist); // Assign psychiatrist to patient


module.exports = router;