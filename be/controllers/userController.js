const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

// Generate Access Token (short-lived)
const generateAccessToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role: role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '15m' }
    );
};


const generateRefreshToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
        { expiresIn: '7d' }
    );
};


exports.registerUser = async (req, res) => {
    try {
        console.log("✅ req.body:", req.body);
        const { email, password, role, timezone } = req.body;

        
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

       
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "User already exists with this email." });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user
        const user = await User.create({
            email,
            passwordHash,
            role: role || 'patient',
            timezone: timezone || 'UTC',
        });

        // Generate tokens
        const access_token = generateAccessToken(user._id, user.role);
        const refresh_token = generateRefreshToken(user._id);

        // Save refresh token to user
        user.refreshToken = refresh_token;
        await user.save();

        res.status(201).json({
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
                timezone: user.timezone,
                createdAt: user.createdAt
            },
            access_token,
            refresh_token,
            message: user.role === 'patient' ? 'User created successfully. Please create your patient profile.' : 'User created successfully.'
        });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: "Server error" });
    }
};

// Login user
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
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
        const refresh_token = generateRefreshToken(user._id);

        // Save refresh token to user
        user.refreshToken = refresh_token;
        await user.save();

        res.json({
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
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

// Refresh Token endpoint
exports.refreshToken = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (!refresh_token) {
            return res.status(401).json({ message: "Refresh token required" });
        }

        // Verify refresh token
        const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
        
        // Find user and check if refresh token matches
        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== refresh_token) {
            return res.status(403).json({ message: "Invalid refresh token" });
        }

        // Generate new access token
        const access_token = generateAccessToken(user._id, user.role);

        res.json({
            access_token,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Refresh token error:", error);
        res.status(403).json({ message: "Invalid refresh token" });
    }
};


exports.logoutUser = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (refresh_token) {
            // Find user and remove refresh token
            const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
            const user = await User.findById(decoded.id);
            
            if (user) {
                user.refreshToken = null;
                await user.save();
            }
        }

        res.json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get all users with pagination
exports.getAllUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Get total count for pagination
        const totalUsers = await User.countDocuments();
        
        // Get users with pagination, excluding sensitive data
        const users = await User.find({}, {
            passwordHash: 0,
            refreshToken: 0
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

        const totalPages = Math.ceil(totalUsers / limit);

        res.json({
            users,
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

        // Build filter object
        const filter = {};

        if (role) {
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

        res.json({
            users,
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
        const validRoles = ['patient', 'admin', 'doctor', 'staff'];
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


