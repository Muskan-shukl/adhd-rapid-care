const PatientProfile = require("../models/PatientProfile");
const User = require("../models/User");

// POST /api/patients/profile
exports.createPatientProfile = async (req, res) => {
    try {
        const {
            userId,
            firstName,
            lastName,
            dateOfBirth,
            countryCode,
            phone,
            emergencyContact,
            medicalHistory
        } = req.body;

        // Check if user exists
        const user = await User.findById(userId);
        if (!user || user.role !== "patient") {
            return res.status(404).json({ message: "Patient user not found" });
        }

        // Check if profile already exists
        const existingProfile = await PatientProfile.findOne({ user: userId });
        if (existingProfile) {
            return res.status(409).json({ message: "Patient profile already exists" });
        }

        // Create profile
        const profile = await PatientProfile.create({
            user: userId,
            firstName,
            lastName,
            dateOfBirth,
            countryCode,
            phone,
            emergencyContact,
            medicalHistory
        });

        res.status(201).json({
            message: "Patient profile created",
            profile
        });
    } catch (err) {
        console.error("CreateProfile Error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
