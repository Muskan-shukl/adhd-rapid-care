const PatientProfile = require("../models/PatientProfile");
const User = require("../models/user");
const Session = require('../models/Session');

// Create or update patient profile
exports.createPatientProfile = async (req, res) => {
    try {
        const { name, email, phone, countryCode, dateOfBirth, emergencyContact, medicalHistory } = req.body;
        const userId = req.user.id; // Get user ID from authenticated user

        if (!userId) {
            return res.status(400).json({ message: "User not authenticated" });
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

            // Populate related fields before returning
            await existingProfile.populate('assignedPsychiatrist', 'name email role profileImage');
            await existingProfile.populate('assigned_nurse_id', 'name email role profileImage');

            return res.status(200).json({
                message: "Patient profile updated successfully",
                patientProfile: existingProfile
            });
        } else {
            // Create new patient profile with all fields properly initialized
            const patientProfile = await PatientProfile.create({
                user: userId,
                name: name || user.name,
                email: email || user.email,
                phone: phone || '',
                countryCode: countryCode || '',
                dateOfBirth: dateOfBirth || null,
                emergencyContact: emergencyContact || {},
                medicalHistory: medicalHistory || {},
                intakeStatus: 'pending',
                
                // Initialize new fields with defaults
                care_plan_onboarding_completed: false,
                subscription_status: 'active',
                preferred_session_type: 'video',
                preferred_appointment_times: [],
                assigned_nurse_id: null
            });
            
            // Populate related fields before returning
            await patientProfile.populate('assignedPsychiatrist', 'name email role profileImage');
            await patientProfile.populate('assigned_nurse_id', 'name email role profileImage');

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
            .populate('assignedPsychiatrist', 'name email role profileImage')
            .populate('assigned_nurse_id', 'name email role profileImage')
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
            .populate('assignedPsychiatrist');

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
        ).populate('assignedPsychiatrist', 'name email role profileImage');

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

exports.getMyProfile = async (req, res) => {
  try {
    const profile = await PatientProfile.findOne({ user: req.user.id })
      .populate('assignedPsychiatrist', 'name email role profileImage')
      .populate('assigned_nurse_id', 'name email role profileImage');
    
    if (!profile) return res.status(404).json({ message: 'Patient profile not found' });
    
    // Trigger care plan status update before returning profile
    await profile.updateCarePlanOnboardingStatus();
    
    // Ensure all new fields are included in the response
    const profileResponse = {
      _id: profile._id,
      user: profile.user,
      name: profile.name,
      email: profile.email,
      dateOfBirth: profile.dateOfBirth,
      countryCode: profile.countryCode,
      phone: profile.phone,
      emergencyContact: profile.emergencyContact,
      medicalHistory: profile.medicalHistory,
      intakeStatus: profile.intakeStatus,
      assignedPsychiatrist: profile.assignedPsychiatrist,
      status: profile.status,
      
      // New fields that should be included
      care_plan_onboarding_completed: profile.care_plan_onboarding_completed,
      subscription_status: profile.subscription_status,
      preferred_session_type: profile.preferred_session_type,
      preferred_appointment_times: profile.preferred_appointment_times,
      assigned_nurse_id: profile.assigned_nurse_id,
      
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt
    };
    
    res.json(profileResponse);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update care plan onboarding status for a specific patient
exports.updateCarePlanStatus = async (req, res) => {
    try {
        const { patientId } = req.params;
        
        const patientProfile = await PatientProfile.findById(patientId);
        if (!patientProfile) {
            return res.status(404).json({ message: "Patient profile not found" });
        }

        // Trigger the care plan status update
        await patientProfile.updateCarePlanOnboardingStatus();
        
        // Get the updated profile
        const updatedProfile = await PatientProfile.findById(patientId)
            .populate('assignedPsychiatrist', 'name email role profileImage')
            .populate('assigned_nurse_id', 'name email role profileImage');

        res.status(200).json({
            message: "Care plan status updated successfully",
            patientProfile: updatedProfile
        });
    } catch (error) {
        console.error("Update care plan status error:", error);
        res.status(500).json({ message: "Server error" });
    }
};



