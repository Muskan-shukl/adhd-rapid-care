const PatientProfile = require("../models/PatientProfile");
const User = require("../models/user");
const Session = require('../models/Session');
const Assessment = require('../models/Assessment'); // Added missing import

// Create or update patient profile
exports.createPatientProfile = async (req, res) => {
    try {
        const { 
            name, 
            email, 
            phone, 
            countryCode, 
            dateOfBirth, 
            address,
            emergencyContact 
        } = req.body;
        
        const userId = req.user.id;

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

        // Validate emergencyContact
        if (emergencyContact && (typeof emergencyContact !== 'object' || !emergencyContact.name || !emergencyContact.phone)) {
            return res.status(400).json({
                message: "Validation error",
                errors: {
                    emergencyContact: "Emergency contact must have name and phone fields"
                }
            });
        }

        // Check if patient profile already exists
        let existingProfile = await PatientProfile.findOne({ user: userId });
        
        if (existingProfile) {
            // Update existing profile with provided fields
            if (name) existingProfile.name = name;
            if (email) existingProfile.email = email;
            if (phone) existingProfile.phone = phone;
            if (countryCode) existingProfile.countryCode = countryCode;
            if (dateOfBirth) existingProfile.dateOfBirth = dateOfBirth;
            
            // Update address if provided
            if (address) {
                existingProfile.address = {
                    ...existingProfile.address || {},
                    ...address
                };
            }
            
            // Update emergency contact if provided
            if (emergencyContact) {
                existingProfile.emergencyContact = {
                    ...existingProfile.emergencyContact || {},
                    ...emergencyContact
                };
            }

            try {
                await existingProfile.save();
                
                // Update user name if it has changed
                if (name && user.name !== name) {
                    user.name = name;
                    await user.save();
                }

                // Populate related fields before returning
                await existingProfile.populate('assignedPsychiatrist', 'name email role profileImage');
                await existingProfile.populate('assigned_nurse_id', 'name email role profileImage');

                return res.status(200).json({
                    message: "Patient profile updated successfully",
                    patientProfile: existingProfile,
                    profile_completion: existingProfile.profile_completion
                });
            } catch (validationError) {
                // Handle mongoose validation errors
                if (validationError.name === 'ValidationError') {
                    return res.status(400).json({
                        message: "Validation error",
                        errors: Object.keys(validationError.errors).reduce((acc, key) => {
                            acc[key] = validationError.errors[key].message;
                            return acc;
                        }, {})
                    });
                }
                throw validationError;
            }
        }

        // Create new patient profile with minimal required fields
        try {
            const patientProfile = await PatientProfile.create({
                user: userId,
                name: name || user.name,
                email: email || user.email,
                phone,
                countryCode: countryCode || '+61',
                dateOfBirth,
                address: address || {},
                emergencyContact: emergencyContact || {},
                intakeStatus: 'pending',
                care_plan_onboarding_completed: false,
                subscription_status: 'active',
                preferred_session_type: 'video',
                preferred_appointment_times: []
            });

            // Update user name if provided
            if (name && user.name !== name) {
                user.name = name;
                await user.save();
            }

            // Populate related fields before returning
            await patientProfile.populate('assignedPsychiatrist', 'name email role profileImage');
            await patientProfile.populate('assigned_nurse_id', 'name email role profileImage');

            res.status(201).json({
                message: "Patient profile created successfully",
                patientProfile,
                profile_completion: patientProfile.profile_completion
            });
        } catch (validationError) {
            // Handle mongoose validation errors
            if (validationError.name === 'ValidationError') {
                return res.status(400).json({
                    message: "Validation error",
                    errors: Object.keys(validationError.errors).reduce((acc, key) => {
                        acc[key] = validationError.errors[key].message;
                        return acc;
                    }, {})
                });
            }
            throw validationError;
        }
    } catch (error) {
        console.error("Patient profile creation/update error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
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
        
        res.json({
            patientProfile: {
                ...profile.toObject(),
                profile_completion: profile.profile_completion
            }
        });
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

// Get assigned nurse details
exports.getAssignedNurse = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Find patient profile
    const patientProfile = await PatientProfile.findOne({ user: patientId })
      .populate('assigned_nurse_id', 'name email profileImage role');

    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }

    if (!patientProfile.assigned_nurse_id) {
      return res.status(404).json({
        success: false,
        message: 'No nurse assigned to this patient'
      });
    }

    res.json({
      success: true,
      nurse: {
        id: patientProfile.assigned_nurse_id._id,
        name: patientProfile.assigned_nurse_id.name,
        email: patientProfile.assigned_nurse_id.email,
        profileImage: patientProfile.assigned_nurse_id.profileImage,
        role: patientProfile.assigned_nurse_id.role
      }
    });

  } catch (error) {
    console.error('Error fetching assigned nurse:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch assigned nurse',
      error: error.message
    });
  }
};

// Upload profile image
exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" });
        }

        const userId = req.user.id;

        // Find both user and patient profile
        const [user, patientProfile] = await Promise.all([
            User.findById(userId),
            PatientProfile.findOne({ user: userId })
        ]);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!patientProfile) {
            return res.status(404).json({ message: "Patient profile not found" });
        }

        // Generate image URL
        const imageUrl = `/uploads/images/${req.file.filename}`;

        // Update both user and patient profile
        user.profileImage = imageUrl;
        patientProfile.profileImage = imageUrl;

        // Save both documents
        await Promise.all([
            user.save(),
            patientProfile.save()
        ]);

        // Update user data in localStorage through response
        res.json({
            message: "Profile image uploaded successfully",
            profileImage: imageUrl,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: imageUrl
            }
        });
    } catch (error) {
        console.error("Error uploading profile image:", error);
        res.status(500).json({ message: "Failed to upload profile image" });
    }
};

// Update patient profile
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;

    // Find patient profile
    const patientProfile = await PatientProfile.findOne({ user: userId });
    if (!patientProfile) {
      return res.status(404).json({ message: "Patient profile not found" });
    }

    // Update allowed fields
    const allowedFields = [
      'name',
      'email',
      'phone',
      'countryCode',
      'dateOfBirth',
      'address',
      'emergencyContact'
    ];

    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        patientProfile[field] = updateData[field];
      }
    });

    // Save the updated profile
    await patientProfile.save();

    // Update user name if it has changed
    if (updateData.name) {
      const user = await User.findById(userId);
      if (user && user.name !== updateData.name) {
        user.name = updateData.name;
        await user.save();
      }
    }

    // Populate related fields before returning
    await patientProfile.populate('assignedPsychiatrist', 'name email role profileImage');
    await patientProfile.populate('assigned_nurse_id', 'name email role profileImage');

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      patientProfile
    });

  } catch (error) {
    console.error("Profile update error:", error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: Object.keys(error.errors).reduce((acc, key) => {
          acc[key] = error.errors[key].message;
          return acc;
        }, {})
      });
    }
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
      error: error.message
    });
  }
};

// Get patient notifications
exports.getNotifications = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Find patient profile
    const patientProfile = await PatientProfile.findOne({ user: patientId });
    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found"
      });
    }

    // Get notifications from various sources
    const notifications = [];

    // 1. Get upcoming sessions
    const upcomingSessions = await Session.find({
      patientId,
      date: { $gte: new Date().toISOString().split('T')[0] },
      status: 'scheduled'
    }).sort({ date: 1, startTime: 1 });

    upcomingSessions.forEach(session => {
      notifications.push({
        type: 'session',
        title: 'Upcoming Session',
        message: `You have a session scheduled on ${session.date} at ${session.startTime}`,
        date: session.date,
        time: session.startTime,
        createdAt: session.createdAt
      });
    });

    // 2. Get recent assessments
    const recentAssessments = await Assessment.find({
      patient: patientProfile._id
    }).sort({ createdAt: -1 }).limit(5);

    recentAssessments.forEach(assessment => {
      notifications.push({
        type: 'assessment',
        title: 'Assessment Update',
        message: `Your assessment status is ${assessment.status}`,
        status: assessment.status,
        createdAt: assessment.createdAt
      });
    });

    // Sort notifications by date
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      notifications
    });

  } catch (error) {
    console.error("Get notifications error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch notifications",
      error: error.message
    });
  }
};

// Get patient sessions
exports.getSessions = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Find patient profile
    const patientProfile = await PatientProfile.findOne({ user: patientId });
    if (!patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found"
      });
    }

    // Get all sessions for this patient
    const sessions = await Session.find({ patientId })
      .populate('doctorId', 'name email profileImage')
      .sort({ date: -1, startTime: -1 });

    res.json({
      success: true,
      sessions: sessions.map(session => ({
        id: session._id,
        date: session.date,
        startTime: session.startTime,
        endTime: session.endTime,
        status: session.status,
        type: session.type,
        doctor: {
          id: session.doctorId._id,
          name: session.doctorId.name,
          email: session.doctorId.email,
          profileImage: session.doctorId.profileImage
        },
        zoomJoinUrl: session.zoomJoinUrl,
        zoomStartUrl: session.zoomStartUrl
      }))
    });

  } catch (error) {
    console.error("Get sessions error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch sessions",
      error: error.message
    });
    }
};



