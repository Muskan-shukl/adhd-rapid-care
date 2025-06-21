const Availability = require("../models/Availability");
const User = require("../models/user");

// Create or update availability
exports.createDoctorAvailability = async (req, res) => {
    try {
        const { userId, timezone, slotDuration, breakDuration, availability } = req.body;

        if (!userId) {
            return res.status(400).json({ message: "userId is required" });
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is a psychiatrist (doctor)
        if (user.role !== 'psychiatrist') {
            return res.status(403).json({ message: "User is not a psychiatrist" });
        }

        let existingAvailability = await Availability.findOne({ userId });

        if (existingAvailability) {
            existingAvailability.timezone = timezone || existingAvailability.timezone;
            existingAvailability.slotDuration = slotDuration || existingAvailability.slotDuration;
            existingAvailability.breakDuration = breakDuration || existingAvailability.breakDuration;
            existingAvailability.availability = availability || existingAvailability.availability;

            const updated = await existingAvailability.save();
            return res.status(200).json({
                message: "Doctor availability updated successfully",
                availability: updated
            });
        } else {
            const created = await Availability.create({
                userId,
                timezone: timezone || 'UTC',
                slotDuration: slotDuration || 30,
                breakDuration: breakDuration || 10,
                availability: availability || {}
            });

            return res.status(201).json({
                message: "Doctor availability created successfully",
                availability: created
            });
        }
    } catch (error) {
        console.error("Doctor availability error:", error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: "Validation error",
                errors: Object.values(error.errors).map(e => e.message)
            });
        }
        res.status(500).json({ message: "Server error" });
    }
};



// Get availability by user ID from params (no authentication required)
exports.getAvailabilityByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ message: "userId parameter is required" });
        }

        const availability = await Availability.findOne({ userId }).populate('userId', 'name email role');
        
        if (!availability) {
            return res.status(404).json({ message: "Availability not found" });
        }

        res.status(200).json({
            message: "Availability retrieved successfully",
            availability
        });
    } catch (error) {
        console.error("Get availability by user ID error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get all availabilities (no authentication required)
exports.getAllAvailabilities = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const availabilities = await Availability.find()
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Availability.countDocuments();

        res.status(200).json({
            message: "Availabilities retrieved successfully",
            availabilities,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Get all availabilities error:", error);
        res.status(500).json({ message: "Server error" });
    }
};



// Get availabilities by role (no authentication required)
exports.getAvailabilitiesByRole = async (req, res) => {
    try {
        const { role } = req.params;

        // Valid roles for availability
        const validRoles = ['psychiatrist', 'nurse', 'admin'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ 
                message: "Invalid role. Must be psychiatrist, nurse, or admin" 
            });
        }

        const users = await User.find({ role }).select('_id name email');
        const userIds = users.map(user => user._id);

        const availabilities = await Availability.find({ userId: { $in: userIds } })
            .populate('userId', 'name email role')
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: `${role.charAt(0).toUpperCase() + role.slice(1)} availabilities retrieved successfully`,
            availabilities
        });
    } catch (error) {
        console.error("Get availabilities by role error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

