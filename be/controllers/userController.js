const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const { OAuth2Client } = require('google-auth-library');
const User = require("../models/user");
const PatientProfile = require("../models/PatientProfile");
const Availability = require('../models/Availability');
const {isNurseCertified} = require("./courseController")
const { getNurseCourseInfo} = require("./courseController")


// Initialize Google OAuth client
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Configure email transporter
const createEmailTransporter = () => {
    // For development/testing - use Gmail or any SMTP service
    // In production, use proper email service like SendGrid, AWS SES, etc.
    

    console.log('📧 Email Configuration Check:');
    console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Set' : '❌ Not set');
    console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Set' : '❌ Not set');
    
    // If no email credentials are provided, use Ethereal for testing
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('⚠️  No email credentials found. Creating test account with Ethereal...');
        
        // For testing without real email credentials
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            auth: {
                user: 'ethereal.user@ethereal.email',
                pass: 'ethereal.pass'
            }
        });
    }
    
    const transporter = nodemailer.createTransport({
        host: 'smtp.zoho.com', // Zoho SMTP server
        port: 587, // Zoho SMTP port
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER || 'your-email@zoho.com', // Your Zoho email
            pass: process.env.EMAIL_PASS || 'your-zoho-app-password' // Your Zoho app password
        }
    });
    
    return transporter;
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken) => {
    try {
        console.log('🚀 Attempting to send password reset email to:', email);
        
        const transporter = createEmailTransporter();
        
        // Test the transporter connection
        console.log('🔗 Testing email connection...');
        await transporter.verify();
        console.log('✅ Email transporter verified successfully');
        
        // Create reset URL - adjust the domain as needed
        const resetURL = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
        console.log('🔗 Reset URL:', resetURL);
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER || 'ADHD Rapid Care <noreply@adhdrapidcare.com>',
            to: email,
            subject: 'Password Reset Request - ADHD Rapid Care',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background-color: #2563eb; padding: 20px; text-align: center;">
                        <h1 style="color: white; margin: 0;">ADHD Rapid Care</h1>
                    </div>
                    
                    <div style="padding: 30px; background-color: #f9fafb;">
                        <h2 style="color: #1f2937; margin-bottom: 20px;">Password Reset Request</h2>
                        
                        <p style="color: #4b5563; margin-bottom: 20px;">
                            Hello,
                        </p>
                        
                        <p style="color: #4b5563; margin-bottom: 20px;">
                            We received a request to reset the password for your ADHD Rapid Care account 
                            associated with <strong>${email}</strong>.
                        </p>
                        
                        <p style="color: #4b5563; margin-bottom: 30px;">
                            Click the button below to reset your password. This link will expire in 10 minutes.
                        </p>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetURL}" 
                               style="background-color: #2563eb; color: white; padding: 12px 30px; 
                                      text-decoration: none; border-radius: 6px; font-weight: bold;
                                      display: inline-block;">
                                Reset My Password
                            </a>
                        </div>
                        
                        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
                            If you didn't request this password reset, please ignore this email. 
                            Your password will remain unchanged.
                        </p>
                        
                        <p style="color: #6b7280; font-size: 14px; margin-top: 15px;">
                            If the button doesn't work, you can copy and paste this link into your browser:
                            <br>
                            <a href="${resetURL}" style="color: #2563eb; word-break: break-all;">${resetURL}</a>
                        </p>
                    </div>
                    
                    <div style="background-color: #e5e7eb; padding: 15px; text-align: center;">
                        <p style="color: #6b7280; font-size: 12px; margin: 0;">
                            © 2024 ADHD Rapid Care. All rights reserved.
                        </p>
                    </div>
                </div>
            `
        };

        console.log('📬 Sending email with options:', {
            from: mailOptions.from,
            to: mailOptions.to,
            subject: mailOptions.subject
        });

        const result = await transporter.sendMail(mailOptions);
        console.log('✅ Password reset email sent successfully:', result.messageId);
        console.log('📧 Email info:', result);
        return true;
    } catch (error) {
        console.error('❌ Email sending error:', error.message);
        console.error('❌ Full error:', error);
        return false;
    }
};

// Generate Access Token (short-lived)
const generateAccessToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role: role },
        process.env.JWT_SECRET || 'ADHDRapidCare@2025',
        { expiresIn: '15m' }
    );
};

const generateRefreshToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role: role },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '30d' }
    );
};


exports.registerUser = async (req, res) => {
    try {
        
        console.log("✅ Starting user registration with data:", {
            ...req.body,
            password: '***'
        });

        const { 
            name, 
            email, 
            password, 
            role, 
            timezone, 
            profileImage,
            dateOfBirth,
            descriptions = "",
            qualifications = ""
        } = req.body;

        console.log("here is incomind data");
        console.log(req.body);
       


        // Validate required fields
        if (!name || !email || !password || !dateOfBirth) {
            return res.status(400).json({ 
                message: "Name, email, password and date of birth are required.",
                missingFields: {
                    name: !name,
                    email: !email,
                    password: !password,
                    dateOfBirth: !dateOfBirth
                }
            });
        }

        // Validate date of birth format
        const dob = new Date(dateOfBirth);
        if (isNaN(dob.getTime())) {
            return res.status(400).json({ 
                message: "Invalid date of birth format. Please use YYYY-MM-DD format."
            });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists with this email." });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Set default profile image based on role
        const defaultImage = role === 'nurse' 
            ? '/nurse_profile_dummy.jpg'
            : 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

        // Create user
        const user = await User.create({
            name,
            email,
            passwordHash,
            dateOfBirth: dob,
            description:descriptions,
            qualifications,
            role: role || 'patient',
            timezone: timezone || 'UTC',
            profileImage: profileImage === 'null' || !profileImage ? defaultImage : profileImage,
        });

        console.log("✅ User created:", {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            dateOfBirth: user.dateOfBirth
        });

        // Generate tokens
        const access_token = generateAccessToken(user._id, user.role);
        const refresh_token = generateRefreshToken(user._id, user.role);

        // Save refresh token to user
        user.refreshToken = refresh_token;
        await user.save();

        console.log("🔄 Creating patient profile for user:", user._id);

        // Create patient profile
        try {
            const patientProfile = await PatientProfile.create({
                user: user._id,
                name: user.name,
                email: user.email,
                dateOfBirth: user.dateOfBirth,
                countryCode: null,
                phone: user.phone,
                profileImage: user.profileImage,
                emergencyContact: {
                    name: null,
                    phone: null
                },
                medicalHistory: {},
                intakeStatus: 'pending',
                assignedPsychiatrist: null,
                care_plan_onboarding_completed: false,
                subscription_status: 'active',
                preferred_session_type: 'video',
                preferred_appointment_times: [],
                assigned_nurse_id: null
            });

            console.log("✅ Patient profile created:", {
                id: patientProfile._id,
                userId: patientProfile.user,
                name: patientProfile.name,
                dateOfBirth: patientProfile.dateOfBirth
            });

        } catch (profileError) {
            console.error("❌ Error creating patient profile:", profileError);
            // Log the full error for debugging
            console.error("Full error details:", {
                name: profileError.name,
                message: profileError.message,
                stack: profileError.stack,
                errors: profileError.errors // For validation errors
            });
        }

        // Return success response
        res.status(201).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                timezone: user.timezone,
                profileImage: user.profileImage,
                dateOfBirth: user.dateOfBirth,
                createdAt: user.createdAt
            },
            access_token,
            refresh_token,
            message: 'User and patient profile created successfully.'
        });

    } catch (err) {
        console.error("❌ Registration error:", err);
        res.status(500).json({ message: "Server error during registration" });
    }
};



// Login user
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        // Check for admin credentials
        if (email === 'admin@adhdcare.com' && password === 'admin123') {
            // Find or create admin user
            let user = await User.findOne({ email: 'admin@adhdcare.com' });
            
            if (!user) {
                // Create admin user if doesn't exist
                const salt = await bcrypt.genSalt(10);
                const passwordHash = await bcrypt.hash('admin123', salt);
                
                user = await User.create({
                    name: 'System Admin',
                    email: 'admin@adhdcare.com',
                    passwordHash,
                    role: 'admin',
                    emailVerified: true,
                    timezone: 'UTC'
                });
            }

            // Update last login
            user.lastLogin = new Date();

            // Generate new tokens
            const access_token = generateAccessToken(user._id, user.role);
            const refresh_token = generateRefreshToken(user._id, user.role);

            // Don't save refresh token to user - generate on demand
            await user.save();

            return res.json({
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    timezone: user.timezone,
                    profileImage: user.profileImage,
                    lastLogin: user.lastLogin,
                    emailVerified: user.emailVerified
                },
                access_token,
                refresh_token,
                message: "Admin login successful"
            });
        }

        // Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Update last login
        user.lastLogin = new Date();

        // Generate new tokens
        const access_token = generateAccessToken(user._id, user.role);
        const refresh_token = generateRefreshToken(user._id, user.role);

        // Save refresh token to user
        user.refreshToken = refresh_token;
        await user.save();

        res.json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                profileImage: user.profileImage,
                timezone: user.timezone,
                lastLogin: user.lastLogin,
                emailVerified: user.emailVerified
            },
            access_token,
            refresh_token
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Refresh Token endpoint - works with refresh token
exports.refreshToken = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(401).json({ message: "Refresh token required" });
        }

        console.log('🔄 Token refresh request received');

        let decoded;
        let userId, userRole;

        try {
            // First try to decode as JWT
            const jwtSecret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'ADHDRapidCare@2025';
            decoded = jwt.verify(refresh_token, jwtSecret);
            userId = decoded.id;
            userRole = decoded.role;
            console.log('✅ JWT refresh token verified');
        } catch (jwtError) {
            console.log('⚠️ JWT verification failed, trying base64 decode...');
            
            // If JWT verification fails, try to decode as base64 encoded data
            try {
                const tokenData = JSON.parse(atob(refresh_token));
                console.log('🔍 Decoded token data:', { userId: tokenData.userId, role: tokenData.role });
                
                if (tokenData.userId && tokenData.role) {
                    userId = tokenData.userId;
                    userRole = tokenData.role;
                    console.log('✅ Base64 refresh token decoded successfully');
                } else {
                    throw new Error('Invalid token data structure');
                }
            } catch (decodeError) {
                console.error('❌ Base64 decode failed:', decodeError.message);
                return res.status(403).json({ message: "Invalid refresh token format" });
            }
        }
        
        // Find user and verify they exist and role matches
        const user = await User.findById(userId);
        if (!user) {
            console.log('❌ User not found for ID:', userId);
            return res.status(403).json({ message: "Invalid refresh token - user not found" });
        }

        if (user.role !== userRole) {
            console.log('❌ Role mismatch:', { userRole: user.role, tokenRole: userRole });
            return res.status(403).json({ message: "Invalid refresh token - role mismatch" });
        }

        // For base64 tokens, we don't verify against stored refresh token
        // since we generate them on-demand on the frontend
        
        // Generate new access token based on user ID and role
        const access_token = generateAccessToken(user._id, user.role);
        
        console.log('✅ New access token generated for user:', user.email);

        res.json({
            access_token,
            message: "Token refreshed successfully"
        });
    } catch (error) {
        console.error("❌ Refresh token error:", error.message);
        res.status(403).json({ message: "Invalid refresh token" });
    }
};


exports.logoutUser = async (req, res) => {
    try {
        // Since we don't store refresh tokens, logout is just a client-side operation
        // The server doesn't need to do anything special
        res.json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Server error" });
    }
};



// Get all users with pagination (excluding admin users)
exports.getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get total count for pagination (excluding admin)
        const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
        
        // Get users with pagination, excluding sensitive data and admin users
        const users = await User.find({ role: { $ne: 'admin' } }, {
            passwordHash: 0,
            refreshToken: 0
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const totalPages = Math.ceil(totalUsers / limit);

        const modifiedUsers = await Promise.all(
            users.map(async (i) => {
            if (i.role === 'nurse') {
                const courseInfo = await getNurseCourseInfo(i._id);
                return { ...i.toObject(),courseInfo };
            }
            return i;
            })
        );

        res.json({
            users:modifiedUsers,
            pagination: {
                currentPage: page,
                totalPages,
                totalUsers,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error("Get all users error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


// Filter users based on various criteria
exports.filterUsers = async (req, res) => {
    try {
        const {
            role,
            email,
            emailVerified,
            startDate,
            endDate,
            lastLoginAfter,
            lastLoginBefore,
            timezone,
            page = 1,
            limit = 10,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object - exclude admin users
        const filter = { role: { $ne: 'admin' } };

        if (role && role !== 'admin') {
            filter.role = role;
        }

        if (email) {
            filter.email = { $regex: email, $options: 'i' }; // Case-insensitive search
        }

        if (emailVerified !== undefined) {
            filter.emailVerified = emailVerified === 'true';
        }

        if (timezone) {
            filter.timezone = timezone;
        }

        // Date range filter for user creation
        if (startDate || endDate) {
            filter.createdAt = {};
            if (startDate) {
                filter.createdAt.$gte = new Date(startDate);
            }
            if (endDate) {
                filter.createdAt.$lte = new Date(endDate);
            }
        }

        // Last login date range filter
        if (lastLoginAfter || lastLoginBefore) {
            filter.lastLogin = {};
            if (lastLoginAfter) {
                filter.lastLogin.$gte = new Date(lastLoginAfter);
            }
            if (lastLoginBefore) {
                filter.lastLogin.$lte = new Date(lastLoginBefore);
            }
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Sort configuration
        const sortConfig = {};
        sortConfig[sortBy] = sortOrder === 'asc' ? 1 : -1;

        // Get total count for pagination
        const totalUsers = await User.countDocuments(filter);

        // Get filtered users
        const users = await User.find(filter, {
            passwordHash: 0,
            refreshToken: 0
        })
        .sort(sortConfig)
        .skip(skip)
        .limit(parseInt(limit));

        const totalPages = Math.ceil(totalUsers / parseInt(limit));
        const updatedUsers = await Promise.all(
            users.map(async (doc) => {
                const u = doc.toObject?.() ?? doc;              // Mongoose Doc -> POJO
                return {
                ...u,
                isCertified: await isNurseCertified(String(u._id)) // or your fn name
                };
            })
        );

        res.json({
            users:updatedUsers,
            filter: {
                role,
                email,
                emailVerified,
                startDate,
                endDate,
                lastLoginAfter,
                lastLoginBefore,
                timezone
            },
            pagination: {
                currentPage: parseInt(page),
                totalPages,
                totalUsers,
                hasNextPage: parseInt(page) < totalPages,
                hasPrevPage: parseInt(page) > 1
            },
            sort: {
                sortBy,
                sortOrder
            }
        });
    } catch (error) {
        console.error("Filter users error:", error);
        res.status(500).json({ message: "Server error" });
    }
};



// Get user by ID
exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id, {
            passwordHash: 0,
            refreshToken: 0
        });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user });
    } catch (error) {
        console.error("Get user by ID error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get users by role
exports.getUsersByRole = async (req, res) => {
    try {
        const { role } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Validate role
        const validRoles = ['patient', 'admin', 'doctor', 'nurse'];
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: "Invalid role specified" });
        }

        // Get total count for pagination
        const totalUsers = await User.countDocuments({ role });

        // Get users by role
        const users = await User.find({ role }, {
            passwordHash: 0,
            refreshToken: 0
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const totalPages = Math.ceil(totalUsers / limit);

        res.json({
            users,
            role,
            pagination: {
                currentPage: page,
                totalPages,
                totalUsers,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error("Get users by role error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Forgot Password - Send reset token
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Please provide a valid email address" });
        }

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            // Explicitly inform that email doesn't exist
            return res.status(404).json({ 
                message: "No account found with this email address",
                emailExists: false
            });
        }

        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        
        // Hash token and set to user
        const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        
        // Set reset token and expiry (10 minutes)
        user.passwordResetToken = hashedToken;
        user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
        
        await user.save();

        // Send password reset email
        const emailSent = await sendPasswordResetEmail(user.email, resetToken);
        
        if (emailSent) {
            res.status(200).json({
                message: "Password reset instructions have been sent to your email address",
                emailExists: true,
                email: user.email
            });
        } else {
            // If email fails, still provide the token for development
            console.log('Email failed to send, providing token for development:', resetToken);
            res.status(200).json({
                message: "Password reset token generated. Email service unavailable - use token below for testing",
                emailExists: true,
                email: user.email,
                resetToken: resetToken, // Only for development when email fails
                instructions: "Use this token with the reset password endpoint within 10 minutes"
            });
        }

    } catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Reset Password - Validate token and update password
exports.resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }

        // Hash the token to compare with stored hashed token
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // Find user with valid reset token that hasn't expired
        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: "Token is invalid or has expired" });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        // Update password and clear reset token fields
        user.passwordHash = passwordHash;
        user.passwordResetToken = undefined;
        user.passwordResetExpires = undefined;
        user.refreshToken = null; // Invalidate existing sessions

        await user.save();

        res.status(200).json({
            message: "Password has been reset successfully. Please log in with your new password."
        });

    } catch (error) {
        console.error("Reset password error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


exports.updatePassword = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id || req.userId;
    const { currentPassword, newPassword } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!newPassword) {
      return res.status(400).json({ message: "New password is required" });
    }
    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long" });
    }

    // Fetch user with password hash
    const user = await User.findById(userId).select("+passwordHash +refreshToken");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // (Optional) verify current password if provided
    if (typeof currentPassword === "string" && currentPassword.length > 0) {
      const ok = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!ok) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
    }

    // Prevent setting the same password again
    const isSame = await bcrypt.compare(newPassword, user.passwordHash);
    if (isSame) {
      return res
        .status(400)
        .json({ message: "New password must be different from the old password" });
    }

    // Hash and save the new password
    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);


    // Housekeeping: invalidate tokens/reset data
    user.refreshToken = null;              // force re-login
    user.passwordResetToken = undefined;   // clear any pending reset
    user.passwordResetExpires = undefined;
    user.passwordChangedAt = new Date();   // helpful if you invalidate JWTs issued before this

    await user.save();

    return res
      .status(200)
      .json({ message: "Password updated successfully. Please log in again." });

  } catch (err) {
    console.error("Update password error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};




// Verify Reset Token - Check if token is valid (optional endpoint)
exports.verifyResetToken = async (req, res) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ message: "Token is required" });
        }

        // Hash the token to compare with stored hashed token
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // Find user with valid reset token that hasn't expired
        const user = await User.findOne({
            passwordResetToken: hashedToken,
            passwordResetExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ 
                message: "Token is invalid or has expired",
                valid: false 
            });
        }

        res.status(200).json({
            message: "Token is valid",
            valid: true,
            email: user.email // Show email for confirmation
        });

    } catch (error) {
        console.error("Verify reset token error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Check if email exists in the system
exports.checkEmailExists = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Please provide a valid email address" });
        }

        // Check if user exists
        const user = await User.findOne({ email });

        if (user) {
            return res.status(200).json({
                message: "Email exists in the system",
                emailExists: true,
                userInfo: {
                    email: user.email,
                    role: user.role,
                    emailVerified: user.emailVerified,
                    createdAt: user.createdAt
                }
            });
        } else {
            return res.status(404).json({
                message: "Email not found in the system",
                emailExists: false
            });
        }

    } catch (error) {
        console.error("Check email exists error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Test email functionality
exports.testEmail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required for testing" });
        }

        console.log('🧪 Testing email functionality...');
        
        // Test transporter connection
        try {
            const transporter = createEmailTransporter();
            await transporter.verify();
            console.log('✅ Email transporter connection successful');
        } catch (error) {
            console.error('❌ Email transporter verification failed:', error);
            return res.status(500).json({
                message: "Email configuration failed",
                error: error.message,
                suggestions: [
                    "Check your EMAIL_USER and EMAIL_PASS environment variables",
                    "Make sure you're using an App Password for Gmail (not your regular password)",
                    "Verify that 2-factor authentication is enabled for Gmail",
                    "Check if 'Less secure app access' is enabled (if not using App Password)"
                ]
            });
        }

        // Send test email
        const testEmailSent = await sendPasswordResetEmail(email, 'test-token-12345');
        
        if (testEmailSent) {
            res.status(200).json({
                message: "Test email sent successfully! Check your inbox.",
                email: email,
                success: true
            });
        } else {
            res.status(500).json({
                message: "Test email failed to send. Check server logs for details.",
                email: email,
                success: false
            });
        }

    } catch (error) {
        console.error("Test email error:", error);
        res.status(500).json({ 
            message: "Server error during email test",
            error: error.message 
        });
    }
};

// Get Doctors List (psychiatrists)
exports.getDoctorsList = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get total count of doctors
        const totalDoctors = await User.countDocuments({ role: 'psychiatrist' });

        // Get doctors with pagination
        const doctors = await User.find({ role: 'psychiatrist' }, {
            passwordHash: 0,
            refreshToken: 0,
            passwordResetToken: 0
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const totalPages = Math.ceil(totalDoctors / limit);

        res.json({
            doctors,
            pagination: {
                currentPage: page,
                totalPages,
                totalDoctors,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
                limit
            },
            message: "Doctors list retrieved successfully"
        });
    } catch (error) {
        console.error("Get doctors list error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get list of doctors
exports.getDoctorsList = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const doctors = await User.find(
            { role: 'doctor' },
            { passwordHash: 0, refreshToken: 0 }
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const total = await User.countDocuments({ role: 'doctor' });

        res.json({
            doctors,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalDoctors: total,
                hasNextPage: skip + limit < total,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error('Error getting doctors list:', error);
        res.status(500).json({ message: 'Server error' });
    }
};



// Get list of nurses
exports.getNursesList = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const nurses = await User.find(
            { role: 'nurse' },
            { passwordHash: 0, refreshToken: 0 }
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const updatedUsers = await Promise.all(
            nurses.map(async (doc) => {
                const u = doc.toObject?.() ?? doc;              // Mongoose Doc -> POJO
                return {
                ...u,
                isCertified: await isNurseCertified(String(u._id)) // or your fn name
                };
            })
        );



        const total = await User.countDocuments({ role: 'nurse' });

        res.json({
            nurses:updatedUsers,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(total / limit),
                totalNurses: total,
                hasNextPage: skip + limit < total,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        console.error('Error getting nurses list:', error);
        res.status(500).json({ message: 'Server error' });
    }
};


// Get Doctor by ID (specific doctor by ID)
exports.getDoctorById = async (req, res) => {
    try {
        const { id } = req.params;

        // if (!id) {
        //     return res.status(400).json({ message: "Doctor ID is required" });
        // }

        // Find doctor by ID and ensure role is psychiatrist
        const doctor = await User.findOne({ 
            _id: id, 
            role: 'psychiatrist' 
        }, {
            passwordHash: 0,
            refreshToken: 0,
            passwordResetToken: 0,
            passwordResetExpires: 0
        });

        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        // You can add additional doctor-specific data here if needed
        // For example, get doctor's availability, ratings, specializations, etc.
        
        res.json({
            doctor,
            message: "Doctor details retrieved successfully"
        });

    } catch (error) {
        console.error("Get doctor by ID error:", error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: "Invalid doctor ID format" });
        }
        res.status(500).json({ message: "Server error" });
    }
};

exports.getNurseById = async (req, res) => {
    try {
        const { id } = req.params;

        const nurse = await User.findOne(
            { _id: id, role: 'nurse' },
            {
                passwordHash: 0,
                refreshToken: 0,
                passwordResetToken: 0,
                passwordResetExpires: 0
            }
        );

        if (!nurse) {
            return res.status(404).json({ message: "Nurse not found" });
        }

        res.json({
            nurse,
            message: "Nurse details retrieved successfully"
        });
    } catch (error) {
        console.error("Get nurse by ID error:", error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: "Invalid nurse ID format" });
        }
        res.status(500).json({ message: "Server error" });
    }
};

// Google OAuth Authentication
exports.googleAuth = async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({ message: "Google credential is required" });
        }

        console.log('🔍 Google OAuth Debug Info:');
        console.log('Backend GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID);
        console.log('Credential received (first 50 chars):', credential.substring(0, 50) + '...');

        // Verify the Google token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        console.log('✅ Google token verified successfully');
        console.log('Token payload audience:', payload.aud);
        console.log('Expected audience:', process.env.GOOGLE_CLIENT_ID);
        
        const { email, name, picture, email_verified } = payload;

        if (!email_verified) {
            return res.status(400).json({ message: "Email not verified by Google" });
        }

        // Check if user already exists
        let user = await User.findOne({ email });

        if (user) {
            // User exists, log them in
            const access_token = generateAccessToken(user._id, user.role);
            const refresh_token = generateRefreshToken(user._id, user.role);

            // Update refresh token
            user.refreshToken = refresh_token;
            await user.save();

            // Auto-create patient profile ONLY if role is patient
            if (user.role === 'patient') {
                try {
                    await PatientProfile.create({
                        user: user._id,
                        name: user.name,
                        email: user.email,
                        dateOfBirth: null,
                        countryCode: null,
                        phone: user.phone,
                        emergencyContact: {
                            name: null,
                            phone: null
                        },
                        medicalHistory: {},
                        intakeStatus: 'pending',
                        assignedPsychiatrist: null
                    });
                    console.log(`✅ Patient profile created for Google user: ${user.name} (${user.email}) with role: ${user.role}`);
                } catch (profileError) {
                    console.error("❌ Error creating patient profile for Google user:", profileError);
                    // Don't fail registration if profile creation fails
                }
            } else {
                console.log(`ℹ️ No patient profile created for Google user: ${user.name} (${user.email}) with role: ${user.role}`);
            }

            return res.status(200).json({
                message: "Login successful",
                access_token,
                refresh_token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    profileImage: user.profileImage,
                    emailVerified: true
                }
            });
        } else {
            // Create new user with Google data
            user = await User.create({
                name,
                email,
                passwordHash: 'google-oauth',
                role: 'patient', // Default role for Google sign-up
                emailVerified: true,
                timezone: 'UTC',
                profileImage: role === 'nurse' ? 
                    'https://img.freepik.com/free-vector/nurse-icon-animation-character_40876-2086.jpg' : 
                    (picture === 'null' || !picture ? 'https://cdn-icons-png.flaticon.com/512/149/149071.png' : picture),
            });

            // Generate tokens
            const access_token = generateAccessToken(user._id, user.role);
            const refresh_token = generateRefreshToken(user._id, user.role);

            // Save refresh token
            user.refreshToken = refresh_token;
            await user.save();

            // Auto-create patient profile ONLY if role is patient
            if (user.role === 'patient') {
                try {
                await PatientProfile.create({
                        user: user._id,
                        name: user.name,
                        email: user.email,
                        dateOfBirth: null,
                        countryCode: null,
                        phone: user.phone,
                        emergencyContact: {
                            name: null,
                            phone: null
                        },
                        medicalHistory: {},
                        intakeStatus: 'pending',
                        assignedPsychiatrist: null
                    });
                    console.log(`✅ Patient profile created for Google user: ${user.name} (${user.email}) with role: ${user.role}`);
                } catch (profileError) {
                    console.error("❌ Error creating patient profile for Google user:", profileError);
                    // Don't fail registration if profile creation fails
                }
            } else {
                console.log(`ℹ️ No patient profile created for Google user: ${user.name} (${user.email}) with role: ${user.role}`);
            }
            return res.status(201).json({
                message: "Account created successfully with Google",
                access_token,
                refresh_token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    profileImage: user.profileImage,
                    emailVerified: true
                }
            });
        }

    } catch (error) {
        console.error("Google OAuth error:", error); 
        if (error.message && error.message.includes('Token used too early')) {
            return res.status(400).json({ message: "Invalid Google token. Please try again." });
        }
        res.status(500).json({ message: "Google authentication failed" });
    }
};

// Update user profile (name, email, timezone, profileImage) for doctor, nurse, or patient
exports.updateUserProfile = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, timezone } = req.body;
        let profileImage = req.body.profileImage;

        // Validate that user is updating their own profile
        if (req.user._id.toString() !== id) {
            return res.status(403).json({ message: "Unauthorized: You can only update your own profile" });
        }

        // Find the user
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Validate user role
        if (!['psychiatrist', 'nurse', 'patient'].includes(user.role)) {
            return res.status(403).json({ message: "Profile updates not allowed for this user role" });
        }

        // Validate required fields
        if (!name || name.trim().length === 0) {
            return res.status(400).json({ message: "Name is required and cannot be empty" });
        }

        if (!email || email.trim().length === 0) {
            return res.status(400).json({ message: "Email is required and cannot be empty" });
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        // Check if email is already taken by another user
        if (email !== user.email) {
            const existingUser = await User.findOne({ email, _id: { $ne: id } });
            if (existingUser) {
                return res.status(409).json({ message: "Email is already taken by another user" });
            }
        }

        // Handle profile image upload
        if (req.file) {
            profileImage = `/images/${req.file.filename}`;
        }

        // Update user fields
        user.name = name.trim();
        user.email = email.trim().toLowerCase();
        user.timezone = timezone || user.timezone || 'UTC';
        
        // Only update profile image if a new one was provided
        if (profileImage) {
            user.profileImage = profileImage;
        }

       
        // Update about field if provided
        if (req.body.about) {
            let about = req.body.about;
            if (typeof about === "string") {
                try {
                    about = JSON.parse(about);
                } catch (e) {
                    about = {};
                }
            }
            user.about = about;
  }

        // Save the updated user
        await user.save();

        res.json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                timezone: user.timezone,
                profileImage: user.profileImage,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Error updating user profile:", error);
        
        // Handle specific database errors
        if (error.code === 11000) {
            return res.status(409).json({ message: "Email is already taken by another user" });
        }
        
        if (error.name === 'ValidationError') {
            return res.status(400).json({ 
                message: "Validation error", 
                details: Object.values(error.errors).map(err => err.message)
            });
        }
        
        res.status(500).json({ message: "Server error while updating profile" });
    }
};

// Upload profile image for doctor, nurse, or patient
exports.uploadProfileImage = async (req, res) => {
    try {
        const { id } = req.params;
        // Only allow user to upload their own image
        if (req.user._id.toString() !== id) {
            return res.status(403).json({ message: "Unauthorized" });
        }
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }
        // The file is saved in fe/public/images
        const imageUrl = `/images/${req.file.filename}`;
        res.json({
            message: "Image uploaded successfully",
            imageUrl
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};



