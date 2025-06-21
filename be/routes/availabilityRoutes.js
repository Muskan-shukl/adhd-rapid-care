const express = require("express");
const router = express.Router();

const { 
    createDoctorAvailability,
    getAvailabilityByUserId,
    getAllAvailabilities,
    getAvailabilitiesByRole,
    getAvailableSlots
} = require("../controllers/availabilityController");

// Create or update doctor availability
router.post("/", createDoctorAvailability);

// Get availability by user ID from URL params
router.get("/user/:userId", getAvailabilityByUserId);

// Get all availabilities with pagination
router.get("/all", getAllAvailabilities);

// Get availabilities by role (psychiatrist, nurse, admin)
router.get("/role/:role", getAvailabilitiesByRole);


// Get available slots for a doctor on a specific date
router.get("/slots", getAvailableSlots);

module.exports = router; 