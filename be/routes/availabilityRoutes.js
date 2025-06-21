const express = require("express");
const router = express.Router();

const { 
    createDoctorAvailability,
    getAvailabilityByUserId,
    getAllAvailabilities,
    getAvailabilitiesByRole,
    getAvailableSlots,
    bookSlot,
    getPatientBookings,
    getDoctorBookings,
    cancelBooking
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

// Session/Booking routes
router.post('/book', bookSlot); // Book a slot
router.get('/bookings/patient/:patientId', getPatientBookings); // Get patient's bookings
router.get('/bookings/doctor/:doctorId', getDoctorBookings); // Get doctor's bookings
router.put('/cancel/:sessionId', cancelBooking); // Cancel a booking

module.exports = router; 