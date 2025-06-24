const PatientProfile = require("../models/PatientProfile");
const User = require("../models/user");
const Session = require('../models/Session');

// Create or update patient profile
exports.createPatientProfile = async (req, res) => {
    try {
        const { userId, name, email, phone, countryCode, dateOfBirth, emergencyContact, medicalHistory } = req.body;

        if (!userId) {
            return res.status(400).json({ message: "userId is required" });
        }

        // Check if user exists and is a patient
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.role !== 'patient') {
            return res.status(403).json({ message: "Only patients can create patient profiles" });
        }

        // Check if patient profile already exists
        let existingProfile = await PatientProfile.findOne({ user: userId });
        
        if (existingProfile) {
            // Update existing profile
            existingProfile.name = name || existingProfile.name || user.name;
            existingProfile.email = email || existingProfile.email || user.email;
            existingProfile.phone = phone || existingProfile.phone;
            existingProfile.countryCode = countryCode || existingProfile.countryCode;
            existingProfile.dateOfBirth = dateOfBirth || existingProfile.dateOfBirth;
            existingProfile.emergencyContact = emergencyContact || existingProfile.emergencyContact;
            existingProfile.medicalHistory = medicalHistory || existingProfile.medicalHistory;

            await existingProfile.save();

            return res.status(200).json({
                message: "Patient profile updated successfully",
                patientProfile: existingProfile
            });
        } else {
            // Create new patient profile
            const patientProfile = await PatientProfile.create({
                user: userId,
                name: name || user.name,
                email: email || user.email,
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
        }
    } catch (error) {
        console.error("Patient profile creation/update error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get patient profile by user ID
exports.getPatientProfile = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ message: "userId is required" });
        }

        const patientProfile = await PatientProfile.findOne({ user: userId });

        if (!patientProfile) {
            return res.status(404).json({ message: "Patient profile not found" });
        }

        res.status(200).json({
            message: "Patient profile retrieved successfully",
            patientProfile
        });
    } catch (error) {
        console.error("Get patient profile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get all patient profiles
exports.getAllPatientProfiles = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const totalProfiles = await PatientProfile.countDocuments();
        
        const patientProfiles = await PatientProfile.find()
            .populate('assignedPsychiatrist', 'name email role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalPages = Math.ceil(totalProfiles / limit);

        res.status(200).json({
            message: "Patient profiles retrieved successfully",
            patientProfiles,
            pagination: {
                currentPage: page,
                totalPages,
                totalProfiles,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
                limit
            }
        });
    } catch (error) {
        console.error("Get all patient profiles error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get patient's assigned psychiatrist
exports.getPatientAssignedPsychiatrist = async (req, res) => {
    try {
        const { patientId } = req.params;

        if (!patientId) {
            return res.status(400).json({ message: "patientId is required" });
        }

        const patientProfile = await PatientProfile.findOne({ user: patientId })
            .populate('assignedPsychiatrist', 'name email role');

        if (!patientProfile) {
            return res.status(404).json({ message: "Patient profile not found" });
        }

        res.status(200).json({
            message: "Patient's assigned psychiatrist retrieved successfully",
            patientId,
            assignedPsychiatrist: patientProfile.assignedPsychiatrist
        });

    } catch (error) {
        console.error("Get assigned psychiatrist error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Assign or update psychiatrist for a patient
exports.assignPsychiatrist = async (req, res) => {
    try {
        const { patientId } = req.params;
        const { psychiatristId } = req.body;

        if (!patientId || !psychiatristId) {
            return res.status(400).json({ 
                message: "patientId and psychiatristId are required" 
            });
        }

        // Check if psychiatrist exists and has the correct role
        const psychiatrist = await User.findById(psychiatristId);
        if (!psychiatrist || psychiatrist.role !== 'psychiatrist') {
            return res.status(404).json({ 
                message: "Psychiatrist not found or user is not a psychiatrist" 
            });
        }

        // Check if patient exists
        const patient = await User.findById(patientId);
        if (!patient || patient.role !== 'patient') {
            return res.status(404).json({ 
                message: "Patient not found or user is not a patient" 
            });
        }

        // Update patient profile with assigned psychiatrist
        const updatedProfile = await PatientProfile.findOneAndUpdate(
            { user: patientId },
            { assignedPsychiatrist: psychiatristId },
            { new: true, upsert: false }
        ).populate('assignedPsychiatrist', 'name email role');

        if (!updatedProfile) {
            return res.status(404).json({ 
                message: "Patient profile not found" 
            });
        }

        res.status(200).json({
            message: "Psychiatrist assigned successfully",
            patientProfile: updatedProfile
        });

    } catch (error) {
        console.error("Assign psychiatrist error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get all patients for a particular doctor
exports.getPatientsForDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params;
        const { search = '', status, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;
        const PatientProfile = require('../models/PatientProfile');

        // Build filter
        const filter = { assignedPsychiatrist: doctorId };
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (status) {
            filter.status = status;
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await PatientProfile.countDocuments(filter);

        // Query
        let patients = await PatientProfile.find(filter)
            .populate('user', 'name email')
            .skip(skip)
            .limit(parseInt(limit));

        // For each patient, find the last session date with this doctor
        let results = await Promise.all(patients.map(async (patient) => {
            const lastSession = await Session.findOne({
                doctorId: doctorId,
                patientId: patient.user._id
            }).sort({ date: -1 });
            return {
                ...patient.toObject(),
                lastSessionDate: lastSession ? lastSession.date : null
            };
        }));

        // Sort
        if (sortBy === 'lastSession') {
            results = results.sort((a, b) => {
                if (!a.lastSessionDate && !b.lastSessionDate) return 0;
                if (!a.lastSessionDate) return 1;
                if (!b.lastSessionDate) return -1;
                if (sortOrder === 'asc') {
                    return a.lastSessionDate.localeCompare(b.lastSessionDate);
                } else {
                    return b.lastSessionDate.localeCompare(a.lastSessionDate);
                }
            });
        } else if (sortBy === 'name') {
            results = results.sort((a, b) => {
                const nameA = a.user.name.toLowerCase();
                const nameB = b.user.name.toLowerCase();
                if (sortOrder === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        res.json({
            success: true,
            data: results,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get patients for doctor error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve patients for doctor',
            error: error.message
        });
    }
};

