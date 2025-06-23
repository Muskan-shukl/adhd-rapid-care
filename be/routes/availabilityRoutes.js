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
const { protect } = require("../middlewares/authMiddleware");

// Protected availability management routes
router.post("/", protect, createDoctorAvailability); // Create or update doctor availability

// Protected availability viewing routes
router.get("/user/:userId", protect, getAvailabilityByUserId); // Get availability by user ID
router.get("/all", protect, getAllAvailabilities); // Get all availabilities (staff only)
router.get("/role/:role", protect,  getAvailabilitiesByRole); // Get availabilities by role (staff only)

// Protected booking routes
router.get("/slots", protect, getAvailableSlots); // Get available slots for a doctor on a specific date
router.post('/book', protect, bookSlot); // Book a slot
router.get('/bookings/patient/:patientId', protect, getPatientBookings); // Get patient's bookings
router.get('/bookings/doctor/:doctorId', protect, getDoctorBookings); // Get doctor's bookings
router.put('/cancel/:sessionId', protect, cancelBooking); // Cancel a booking

module.exports = router; 