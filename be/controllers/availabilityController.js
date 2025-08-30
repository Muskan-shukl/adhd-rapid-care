const Availability = require("../models/Availability");
const User = require("../models/user");
const Session = require("../models/Session");
const PatientProfile = require('../models/PatientProfile');
const { createZoomMeeting } = require('../utils/zoom');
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

// Get available slots for a user on a specific date
exports.getAvailableSlots = async (req, res) => {
    try {
        const { userId, date } = req.query;

        if (!userId || !date) {
            return res.status(400).json({ 
                message: "userId and date query parameters are required. Format: ?userId=xxx&date=YYYY-MM-DD" 
            });
        }

        // Validate date format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({ 
                message: "Date must be in YYYY-MM-DD format" 
            });
        }

        // Get user's availability and role
        const user = await Availability.findOne({ userId });
        const userDoc = await User.findById(userId);
        
        if (!user) {
            return res.status(404).json({ message: "User availability not found" });
        }

        // First, check for date-specific availability
        let dayAvailability = null;
        if (user.dateAvailability && Array.isArray(user.dateAvailability)) {
            const dateAvailability = user.dateAvailability.find(da => {
                if (!da.date) return false;
                const dbDate = typeof da.date === 'string' ? da.date.split('T')[0] : da.date.toISOString().split('T')[0];
                return dbDate === date;
            });
            
            if (dateAvailability && dateAvailability.enabled) {
              
                // Handle new multiple time slots structure
                if (dateAvailability.timeSlots && Array.isArray(dateAvailability.timeSlots)) {
                    // For multiple time slots, we need to generate slots for each time range
                    // For now, return the first available time slot to maintain compatibility
                    const firstSlot = dateAvailability.timeSlots.find(slot => slot.enabled);
                    if (firstSlot) {
                        dayAvailability = {
                            start: firstSlot.startTime,
                            end: firstSlot.endTime,
                            multipleSlots: dateAvailability.timeSlots.filter(slot => slot.enabled)
                        };
                    }
                } else if (dateAvailability.startTime && dateAvailability.endTime) {
                    // Handle legacy single time slot structure
                    dayAvailability = {
                        start: dateAvailability.startTime,
                        end: dateAvailability.endTime
                    };
                }
            }
        }

        // If no date-specific availability, fall back to weekly pattern
        if (!dayAvailability && user.weeklyPatterns && Array.isArray(user.weeklyPatterns)) {
            const weekday = getWeekdayFromDate(date);
            const weeklyPattern = user.weeklyPatterns.find(pattern => 
                pattern.dayOfWeek === weekday && pattern.enabled
            );
            
            if (weeklyPattern) {
                dayAvailability = {
                    start: weeklyPattern.startTime,
                    end: weeklyPattern.endTime
                };
            }
        }

        // If still no availability, check legacy availability (backward compatibility)
        if (!dayAvailability && user.legacyAvailability) {
            const weekday = getWeekdayFromDate(date);
            const legacyDayAvailability = user.legacyAvailability.get(weekday);
            
            if (legacyDayAvailability && legacyDayAvailability.start && legacyDayAvailability.end) {
                dayAvailability = {
                    start: legacyDayAvailability.start,
                    end: legacyDayAvailability.end
                };
            }
        }

        // Check if user has availability for this day
        if (!dayAvailability) {
            const weekday = getWeekdayFromDate(date);
            return res.status(200).json({
                message: "User is not available on this day",
                userId,
                date,
                weekday,
                availableSlots: []
            });
        }

        // For multiple time slots, we don't need start/end validation since we'll generate slots for each range
        if (!dayAvailability.multipleSlots && (!dayAvailability.start || !dayAvailability.end)) {
            const weekday = getWeekdayFromDate(date);
            return res.status(200).json({
                message: "User is not available on this day",
                userId,
                date,
                weekday,
                availableSlots: []
            });
        }

        // Set slot duration based on role
        const isNurse = userDoc?.role === 'nurse';
        const slotDuration = isNurse ? 20 : (user.slotDuration || 30); // Force 20 minutes for nurses
        const breakDuration = isNurse ? 0 : (user.breakDuration || 10); // No break for nurses

        // Get booked sessions for this user on this date
        let bookedTimes = [];
        if (isNurse) {
            const NurseSession = require('../models/NurseSession');
            // Get the date range for the query
            const startOfDay = new Date(`${date}T00:00:00.000Z`);
            const endOfDay = new Date(`${date}T23:59:59.999Z`);

            const bookedSessions = await NurseSession.find({
                nurseId: userId,
                scheduledAt: {
                    $gte: startOfDay,
                    $lte: endOfDay
                },
                status: { $in: ['scheduled', 'in_progress'] }
            });

            // Convert scheduledAt to time string format
            bookedTimes = bookedSessions.map(session => {
                const scheduledTime = new Date(session.scheduledAt);
                return scheduledTime.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit', 
                    hour12: true,
                    timeZone: 'UTC'
                });
            });
            console.log('Booked nurse slots:', bookedTimes);
        } else {
            const bookedSessions = await Session.find({ 
                doctorId: userId,
                date, 
                status: { $in: ['scheduled', 'in_progress'] }
            });
            bookedTimes = bookedSessions.map(session => session.startTime);
        }

        // Generate available slots based on availability window(s)
        const availableSlots = [];
        
        // Handle multiple time slots if available
        if (dayAvailability.multipleSlots && Array.isArray(dayAvailability.multipleSlots)) {
            console.log(`Processing ${dayAvailability.multipleSlots.length} time slots for date ${date}`);
            console.log('Multiple slots data:', JSON.stringify(dayAvailability.multipleSlots, null, 2));
            
            // Generate slots for each time range
            for (const timeSlot of dayAvailability.multipleSlots) {
                console.log(`Processing time slot: ${timeSlot.startTime} - ${timeSlot.endTime}`);
                console.log('Time slot data:', JSON.stringify(timeSlot, null, 2));
                
                if (timeSlot.enabled && timeSlot.startTime && timeSlot.endTime) {
                    let current = timeSlot.startTime;
                    let slotsInThisRange = 0;
                    console.log(`Starting slot generation from ${current} to ${timeSlot.endTime}`);
                    
                    while (isBefore(current, timeSlot.endTime)) {
                        const end = addMinutes(current, slotDuration);
                        console.log(`Generated slot: ${current} - ${end}`);
                        
                        // Check if slot fits within availability window and is not booked
                        if (isBefore(end, timeSlot.endTime) || end === timeSlot.endTime) {
                            // For nurse sessions, check if the current time slot is booked
                            const isBooked = bookedTimes.some(bookedTime => {
                                // Convert both times to 24-hour format for comparison
                                const currentTime24h = convertTo24Hour(current);
                                const bookedTime24h = convertTo24Hour(bookedTime);
                                return currentTime24h === bookedTime24h;
                            });

                            if (!isBooked) {
                                availableSlots.push({ 
                                    start: current, 
                                    end: end,
                                    duration: slotDuration
                                });
                                slotsInThisRange++;
                                console.log(`Added available slot: ${current} - ${end}`);
                            }
                        }
                        
                        // Move to next slot (add slot duration + break duration)
                        current = addMinutes(end, breakDuration);
                        console.log(`Moving to next slot: ${current}`);
                    }
                    console.log(`Generated ${slotsInThisRange} slots for time range ${timeSlot.startTime} - ${timeSlot.endTime}`);
                } else {
                    console.log(`Time slot not enabled or missing data: enabled=${timeSlot.enabled}, startTime=${timeSlot.startTime}, endTime=${timeSlot.endTime}`);
                }
            }
            console.log(`Total available slots generated: ${availableSlots.length}`);
        } else {
            // Handle single time slot (legacy or single slot)
            let current = dayAvailability.start;
            
            while (isBefore(current, dayAvailability.end)) {
                const end = addMinutes(current, slotDuration);
                
                // Check if slot fits within availability window and is not booked
                if (isBefore(end, dayAvailability.end) || end === dayAvailability.end) {
                    // For nurse sessions, check if the current time slot is booked
                    const isBooked = bookedTimes.some(bookedTime => {
                        // Convert both times to 24-hour format for comparison
                        const currentTime24h = convertTo24Hour(current);
                        const bookedTime24h = convertTo24Hour(bookedTime);
                        return currentTime24h === bookedTime24h;
                    });

                    if (!isBooked) {
                        availableSlots.push({ 
                            start: current, 
                            end: end,
                            duration: slotDuration
                        });
                    }
                }
                
                // Move to next slot (add slot duration + break duration)
                current = addMinutes(end, breakDuration);
            }
        }

        const weekday = getWeekdayFromDate(date);
        res.status(200).json({
            message: "Available slots generated successfully",
            user: {
                id: userId,
                timezone: user.timezone,
                slotDuration,
                breakDuration,
                role: userDoc?.role
            },
            date,
            weekday,
            availabilityWindow: dayAvailability.multipleSlots ? {
                multipleSlots: dayAvailability.multipleSlots.length,
                timeRanges: dayAvailability.multipleSlots.map(slot => ({
                    start: slot.startTime,
                    end: slot.endTime
                }))
            } : {
                start: dayAvailability.start,
                end: dayAvailability.end
            },
            totalSlots: availableSlots.length,
            bookedSlots: bookedTimes.length,
            availableSlots
        });

    } catch (error) {
        console.error("Get available slots error:", error);
        res.status(500).json({ message: "Server error", details: error.message });
    }
};

// Book a slot (create a session)
exports.bookSlot = async (req, res) => {
    try {
        console.log("Booking request received:", req.body);
        
        // Handle both field name variations: startTime/endTime or start/end
        const { 
            doctorId, 
            patientId, 
            date, 
            startTime: startTimeField, 
            endTime: endTimeField,
            start,
            end 
        } = req.body;

        const startTime = startTimeField || start;
        const endTime = endTimeField || end;

        // Validate required fields
        if (!doctorId || !patientId || !date || !startTime || !endTime) {
            return res.status(400).json({ 
                message: "All fields are required: doctorId, patientId, date, startTime/start, endTime/end",
                received: { doctorId, patientId, date, startTime, endTime }
            });
        }

        // Validate date format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(date)) {
            return res.status(400).json({ 
                message: "Date must be in YYYY-MM-DD format" 
            });
        }

        // Check if the date is in the past
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Set to start of day
        const bookingDate = new Date(date);
        if (bookingDate < today) {
            return res.status(400).json({ 
                message: "Cannot book appointments for past dates" 
            });
        }

        // Check if doctor exists and is a psychiatrist
        const doctor = await User.findById(doctorId);
        if (!doctor || doctor.role !== 'psychiatrist') {
            return res.status(404).json({ message: "Doctor not found or not a psychiatrist" });
        }

        // Check if patient exists
        const patient = await User.findById(patientId);
        if (!patient) {
            return res.status(404).json({ message: "Patient not found" });
        }

        // Check if patient has a verified referral
        const Referral = require('../models/Referral');
        const activeReferral = await Referral.findActiveForPatient(patientId);
        
        // Allow booking but warn if referral not verified
        let referralStatus = {
            hasVerifiedReferral: false,
            canStartSession: false,
            message: null
        };
        
        if (activeReferral && activeReferral.status === 'verified') {
            referralStatus.hasVerifiedReferral = true;
            referralStatus.canStartSession = true;
        } else if (activeReferral) {
            referralStatus.message = `Referral status: ${activeReferral.status}. Session cannot start until referral is verified by a psychiatrist.`;
        } else {
            referralStatus.message = "No referral found. Please upload a GP referral. Session cannot start until referral is verified.";
        }

        // Check if the slot is already booked
        const existingSession = await Session.findOne({
            doctorId,
            date,
            startTime,
            status: "scheduled"
        });

        if (existingSession) {
            return res.status(409).json({ message: "This slot is already booked" });
        }

        // Calculate duration
        const start24h = convertTo24Hour(startTime);
        const end24h = convertTo24Hour(endTime);
        const startMinutes = parseInt(start24h.split(':')[0]) * 60 + parseInt(start24h.split(':')[1]);
        const endMinutes = parseInt(end24h.split(':')[0]) * 60 + parseInt(end24h.split(':')[1]);
        const duration = endMinutes - startMinutes;

        // Create a unique Zoom meeting for this session
        let zoomJoinUrl = null;
        let zoomStartUrl = null;
        let zoomMeetingId = null;
        try {
            const zoomMeeting = await createZoomMeeting({
                topic: `Session with Doctor ${doctor.name}`,
                startTime: new Date(date + 'T' + start24h + ':00').toISOString(),
            });
            console.log('Zoom meeting created:', zoomMeeting); // Log the full response
            zoomJoinUrl = zoomMeeting.join_url;
            zoomStartUrl = zoomMeeting.start_url;
            zoomMeetingId = zoomMeeting.id;
        } catch (zoomErr) {
            console.error('Zoom meeting creation failed:', zoomErr.message);
            console.error('Zoom error details:', zoomErr.response?.data || zoomErr);
        }

        // Link the patient's referral to this doctor when session is booked
        const patientReferral = await Referral.findOne({ 
            patient: patientId,
            status: { $in: ['pending', 'verified'] }
        }).sort({ createdAt: -1 });

        // Create the session
        const session = await Session.create({
            doctorId,
            patientId,
            date,
            startTime,
            endTime,
            duration,
            status: "scheduled",
            zoomJoinUrl,
            zoomStartUrl,
            zoomMeetingId,
            referral: patientReferral?._id // Link referral to session
        });

        // Update patient profile with assigned psychiatrist
        const updatedProfile = await PatientProfile.findOneAndUpdate(
            { user: patientId },
            { assignedPsychiatrist: doctorId },
            { new: true, upsert: false }
        );

        // Update latest assessment's reviewedBy to the selected doctor
        if (updatedProfile) {
            const latestAssessment = await require('../models/Assessment').findOne({ patient: updatedProfile._id })
                .sort({ createdAt: -1 });
            if (latestAssessment) {
                latestAssessment.reviewedBy = doctorId;
                await latestAssessment.save();
            }
        }

        // Populate the session with doctor and patient details
        const populatedSession = await Session.findById(session._id)
            .populate('doctorId', 'name email role profileImage')
            .populate('patientId', 'name email role profileImage');


        res.status(201).json({
            message: "Slot booked successfully",
            referralStatus: referralStatus,
            session: {
                id: populatedSession._id,
                doctor: {
                    id: populatedSession.doctorId._id,
                    name: populatedSession.doctorId.name,
                    email: populatedSession.doctorId.email,
                    role: populatedSession.doctorId.role,
                    profileImage: populatedSession.doctorId.profileImage
                },
                patient: {
                    id: populatedSession.patientId._id,
                    name: populatedSession.patientId.name,
                    email: populatedSession.patientId.email,
                    role: populatedSession.patientId.role,
                    profileImage: populatedSession.patientId.profileImage
                },
                date: populatedSession.date,
                startTime: populatedSession.startTime,
                endTime: populatedSession.endTime,
                status: populatedSession.status,
                duration: populatedSession.duration,
                type: populatedSession.type || 'consultation',
                createdAt: populatedSession.createdAt,
                updatedAt: populatedSession.updatedAt,
                canStartSession: referralStatus.canStartSession
            }
        });

    } catch (error) {
        console.error("Book slot error:", error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: "Validation error",
                errors: Object.values(error.errors).map(e => e.message)
            });
        }
        res.status(500).json({ message: "Server error" });
    }
};

// Get patient's bookings
exports.getPatientBookings = async (req, res) => {
    try {
        const { patientId } = req.params;

        if (!patientId) {
            return res.status(400).json({ message: "patientId is required" });
        }

        const sessions = await Session.find({ patientId })
            .populate('doctorId', 'name email profileImage')
            .populate('patientId', 'name email profileImage')
            .sort({ date: 1, startTime: 1 });

        res.status(200).json({
            message: "Patient bookings retrieved successfully",
            bookings: sessions
        });

    } catch (error) {
        console.error("Get patient bookings error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get doctor's bookings
exports.getDoctorBookings = async (req, res) => {
    try {
        const { doctorId } = req.params;

        if (!doctorId) {
            return res.status(400).json({ message: "doctorId is required" });
        }

        const sessions = await Session.find({ doctorId })
            .populate('doctorId', 'name email profileImage')
            .populate('patientId', 'name email profileImage')
            .sort({ date: 1, startTime: 1 });

        res.status(200).json({
            message: "Doctor bookings retrieved successfully",
            bookings: sessions
        });

    } catch (error) {
        console.error("Get doctor bookings error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!sessionId) {
            return res.status(400).json({ message: "sessionId is required" });
        }

        const session = await Session.findByIdAndUpdate(
            sessionId,
            { status: "cancelled" },
            { new: true }
        ).populate('doctorId', 'name email profileImage').populate('patientId', 'name email profileImage');

        if (!session) {
            return res.status(404).json({ message: "Session not found" });
        }

        res.status(200).json({
            message: "Booking cancelled successfully",
            session
        });

    } catch (error) {
        console.error("Cancel booking error:", error);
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

        // Check if user is a psychiatrist or nurse
        if (!['psychiatrist', 'nurse'].includes(user.role)) {
            return res.status(403).json({ message: "User must be a psychiatrist or nurse to create availability" });
        }

        let existingAvailability = await Availability.findOne({ userId });

        if (existingAvailability) {
            existingAvailability.timezone = timezone || existingAvailability.timezone;
            existingAvailability.slotDuration = slotDuration || existingAvailability.slotDuration;
            existingAvailability.breakDuration = breakDuration || existingAvailability.breakDuration;
            existingAvailability.availability = availability || existingAvailability.availability;

            const updated = await existingAvailability.save();
            return res.status(200).json({
                message: "Availability updated successfully",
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
                message: "Availability created successfully",
                availability: created
            });
        }
    } catch (error) {
        console.error("Availability creation/update error:", error);
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: "Validation error",
                errors: Object.values(error.errors).map(e => e.message)
            });
        }
        res.status(500).json({ message: "Server error" });
    }
};

// Add availability for a specific date
exports.addDateAvailability = async (req, res) => {
    try {
        const { userId, date, timeSlots, enabled = true } = req.body;

        if (!userId || !date || !timeSlots || !Array.isArray(timeSlots) || timeSlots.length === 0) {
            return res.status(400).json({ message: "userId, date, and timeSlots array are required" });
        }

        // Validate time slots
        for (const slot of timeSlots) {
            if (!slot.startTime || !slot.endTime) {
                return res.status(400).json({ message: "Each time slot must have startTime and endTime" });
            }
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is a psychiatrist or nurse
        if (!['psychiatrist', 'nurse'].includes(user.role)) {
            return res.status(403).json({ message: "User must be a psychiatrist or nurse to create availability" });
        }

        // Find existing availability or create new one
        let availability = await Availability.findOne({ userId });

        if (!availability) {
            // Create new availability document
            availability = new Availability({
                userId,
                timezone: user.timezone || 'UTC',
                slotDuration: 30,
                breakDuration: 10,
                dateAvailability: []
            });
        }

        // Check if date already exists
        const existingDateIndex = availability.dateAvailability.findIndex(
            da => da.date.toISOString().split('T')[0] === date
        );

        if (existingDateIndex !== -1) {
            // Update existing date with new time slots
            availability.dateAvailability[existingDateIndex] = {
                date: new Date(date),
                timeSlots: timeSlots.map(slot => ({
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    enabled: slot.enabled !== undefined ? slot.enabled : true
                })),
                enabled
            };
        } else {
            // Add new date with time slots
            availability.dateAvailability.push({
                date: new Date(date),
                timeSlots: timeSlots.map(slot => ({
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    enabled: slot.enabled !== undefined ? slot.enabled : true
                })),
                enabled
            });
        }

        // Update timestamp
        availability.updatedAt = new Date();

        await availability.save();

        res.status(200).json({
            message: "Date availability added successfully",
            availability: availability
        });

    } catch (error) {
        console.error('Error adding date availability:', error);
        res.status(500).json({
            message: "Error adding date availability",
            error: error.message
        });
    }
};

// Get availability by user ID from params (no authentication required)
exports.getAvailabilityByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({ message: "userId parameter is required" });
        }

        const availability = await Availability.findOne({ userId }).populate('userId', 'name email role profileImage');
        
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
            .populate('userId', 'name email role profileImage')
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
            .populate('userId', 'name email role profileImage')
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

// Add this controller for week-based slot availability
exports.getAvailableSlotsForRange = async (req, res) => {
  try {
    const { userId, dateFrom, dateTo } = req.query;
    if (!userId || !dateFrom || !dateTo) {
      return res.status(400).json({ message: "userId, dateFrom, and dateTo are required" });
    }
    const start = new Date(dateFrom);
    const end = new Date(dateTo);
    const days = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      days.push(new Date(d));
    }
    const results = {};
    for (const day of days) {
      const dateStr = day.toISOString().slice(0, 10);
      // Reuse your existing logic for a single date
      req.query.date = dateStr;
      // Use a fake response object to capture the output
      let slotData = null;
      const fakeRes = {
        status: () => fakeRes,
        json: (data) => { slotData = data; return data; }
      };
      await exports.getAvailableSlots({ query: { userId, date: dateStr } }, fakeRes);
      results[dateStr] = slotData && slotData.availableSlots ? slotData.availableSlots : [];
    }
    res.status(200).json({ slotsByDate: results });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Get availability for a date range
exports.getDateAvailability = async (req, res) => {
    try {
        const { userId, dateFrom, dateTo } = req.query;

        if (!userId) {
            return res.status(400).json({ message: "userId is required" });
        }

        // Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if user is a psychiatrist or nurse
        if (!['psychiatrist', 'nurse'].includes(user.role)) {
            return res.status(403).json({ message: "User must be a psychiatrist or nurse to view availability" });
        }

        // Find availability for the user
        const availability = await Availability.findOne({ userId });
        
        if (!availability || !availability.dateAvailability) {
            return res.status(200).json({
                message: "No date-based availability found",
                availability: []
            });
        }

        let filteredAvailability = availability.dateAvailability;

        // Filter by date range if provided
        if (dateFrom && dateTo) {
            const startDate = new Date(dateFrom);
            const endDate = new Date(dateTo);
            
            filteredAvailability = availability.dateAvailability.filter(da => {
                const availabilityDate = new Date(da.date);
                return availabilityDate >= startDate && availabilityDate <= endDate;
            });
        }

        res.status(200).json({
            message: "Date availability retrieved successfully",
            availability: filteredAvailability
        });

    } catch (error) {
        console.error('Error getting date availability:', error);
        res.status(500).json({
            message: "Error retrieving date availability",
            error: error.message
        });
    }
};

