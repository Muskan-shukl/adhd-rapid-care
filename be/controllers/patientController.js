const PatientProfile = require("../models/PatientProfile");
const User = require("../models/User");

// Create patient profile
exports.createPatientProfile = async (req, res) => {
    try {
        const { firstName, lastName, phone, countryCode, dateOfBirth, emergencyContact, medicalHistory } = req.body;
        const userId = req.user.id; // From JWT token

        // Check if user exists and is a patient
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.role !== 'patient') {
            return res.status(403).json({ message: "Only patients can create patient profiles" });
        }

        // Check if patient profile already exists
        const existingProfile = await PatientProfile.findOne({ user: userId });
        if (existingProfile) {
            return res.status(409).json({ message: "Patient profile already exists" });
        }

        // Create patient profile
        const patientProfile = await PatientProfile.create({
            user: userId,
            firstName: firstName || '',
            lastName: lastName || '',
            phone: phone || '',
            countryCode: countryCode || '',
            dateOfBirth: dateOfBirth || null,
            emergencyContact: emergencyContact || {},
            medicalHistory: medicalHistory || {},
            intakeStatus: 'pending'
        });

        res.status(201).json({
            message: "Patient profile created successfully",
            patientProfile
        });
    } catch (error) {
        console.error("Patient profile creation error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

