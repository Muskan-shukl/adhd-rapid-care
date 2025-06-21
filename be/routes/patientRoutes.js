const express = require("express");
const router = express.Router();
const { 
    createPatientProfile,
    getPatientProfile,
    getAllPatientProfiles
} = require("../controllers/patientController");

// Patient profile routes (no authentication required)
router.post("/profile", createPatientProfile); // Create/update patient profile
router.get("/profile/:userId", getPatientProfile); // Get patient profile by user ID
router.get("/profiles", getAllPatientProfiles); // Get all patient profiles

module.exports = router;