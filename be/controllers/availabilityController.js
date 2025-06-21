const Availability = require("../models/Availability");
const User = require("../models/user");

// Helper function to convert AM/PM time to 24-hour format
const convertTo24Hour = (time12h) => {
    const [time, modifier] = time12h.split(/\s+/);
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
        hours = '00';
    }
    
    if (modifier.toUpperCase() === 'PM') {
        hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}`;
};

// Helper function to convert 24-hour time to AM/PM format
const convertTo12Hour = (time24h) => {
    const [hours, minutes] = time24h.split(':');
    const hour = parseInt(hours, 10);
    
    if (hour === 0) {
        return `12:${minutes} AM`;
    } else if (hour < 12) {
        return `${hour}:${minutes} AM`;
    } else if (hour === 12) {
        return `12:${minutes} PM`;
    } else {
        return `${hour - 12}:${minutes} PM`;
    }
};

// Helper function to add minutes to time string (works with 24-hour format)
const addMinutes = (time12h, minsToAdd) => {
    // Convert to 24-hour format for calculation
    const time24h = convertTo24Hour(time12h);
    const [hour, minute] = time24h.split(":").map(Number);
    const date = new Date(0, 0, 0, hour, minute + minsToAdd);
    const h = String(date.getHours()).padStart(2, "0");
    const m = String(date.getMinutes()).padStart(2, "0");
    
    // Convert back to 12-hour format
    return convertTo12Hour(`${h}:${m}`);
};

// Helper function to compare time strings (AM/PM format)
const isBefore = (time1_12h, time2_12h) => {
    const time1_24h = convertTo24Hour(time1_12h);
    const time2_24h = convertTo24Hour(time2_12h);
    
    const [h1, m1] = time1_24h.split(":").map(Number);
    const [h2, m2] = time2_24h.split(":").map(Number);
    return h1 < h2 || (h1 === h2 && m1 < m2);
};

// Helper function to get weekday from date
const getWeekdayFromDate = (dateString) => {
    const date = new Date(dateString);
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
};

// Get available slots for a doctor on a specific date
exports.getAvailableSlots = async (req, res) => {
    try {
        const { doctorId, date } = req.query;

        if (!doctorId || !date) {
            return res.status(400).json({ 
                message: "doctorId and date query parameters are required. Format: ?doctorId=xxx&date=YYYY-MM-DD" 
            });
        }

        // Validate date format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({ 
                message: "Date must be in YYYY-MM-DD format" 
            });
        }

        // Get doctor's availability (using userId field as doctorId)
        const doctor = await Availability.findOne({ userId: doctorId });
        if (!doctor) {
            return res.status(404).json({ message: "Doctor availability not found" });
        }

        // Get weekday from date
        const weekday = getWeekdayFromDate(date);
        const dayAvailability = doctor.availability[weekday];

        // Check if doctor has availability for this day
        if (!dayAvailability || !dayAvailability.start || !dayAvailability.end) {
            return res.status(200).json({
                message: "Doctor is not available on this day",
                doctorId,
                date,
                weekday,
                availableSlots: []
            });
        }

        const slotDuration = doctor.slotDuration || 30;
        const breakDuration = doctor.breakDuration || 10;

        // Generate available slots based on availability window
        const availableSlots = [];
        let current = dayAvailability.start; // AM/PM format

        while (isBefore(current, dayAvailability.end)) {
            const end = addMinutes(current, slotDuration);
            
            // Check if slot fits within availability window
            if (isBefore(end, dayAvailability.end) || end === dayAvailability.end) {
                availableSlots.push({ 
                    start: current, 
                    end: end,
                    duration: slotDuration
                });
            }
            
            // Move to next slot (add slot duration + break duration)
            current = addMinutes(end, breakDuration);
        }

        res.status(200).json({
            message: "Available slots generated successfully",
            doctor: {
                id: doctorId,
                timezone: doctor.timezone,
                slotDuration,
                breakDuration
            },
            date,
            weekday,
            availabilityWindow: {
                start: dayAvailability.start,
                end: dayAvailability.end
            },
            totalSlots: availableSlots.length,
            availableSlots
        });

    } catch (error) {
        console.error("Get available slots error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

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

