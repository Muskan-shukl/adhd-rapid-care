const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

// Generate Access Token
const generateAccessToken = (adminId) => {
    return jwt.sign(
        { id: adminId, role: 'admin' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '15m' }
    );
};

// Generate Refresh Token
const generateRefreshToken = (adminId) => {
    return jwt.sign(
        { id: adminId },
        process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
        { expiresIn: '7d' }
    );
};

// Admin Login with hardcoded credentials
exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        // Hardcoded admin credentials
        const ADMIN_EMAIL = 'admin@adhdcare.com';
        const ADMIN_PASSWORD = 'admin123';

        // Check credentials
        if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Find or create admin in database
        let admin = await Admin.findOne({ email: ADMIN_EMAIL });
        
        if (!admin) {
            // Create admin if doesn't exist
            admin = await Admin.create({
                email: ADMIN_EMAIL,
                password: ADMIN_PASSWORD,
                name: 'System Admin'
            });
        }

        // Update last login
        admin.lastLogin = new Date();

        // Generate tokens
        const access_token = generateAccessToken(admin._id);
        const refresh_token = generateRefreshToken(admin._id);

        // Save refresh token
        admin.refreshToken = refresh_token;
        await admin.save();

        res.json({
            admin: {
                id: admin._id,
                email: admin.email,
                name: admin.name,
                lastLogin: admin.lastLogin
            },
            access_token,
            refresh_token,
            message: "Admin login successful"
        });
    } catch (error) {
        console.error("Admin login error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Get Admin Profile
exports.getAdminProfile = async (req, res) => {
    try {
        const admin = await Admin.findById(req.user.id).select('-password -refreshToken');
        
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }

        res.json({
            admin: {
                id: admin._id,
                email: admin.email,
                name: admin.name,
                lastLogin: admin.lastLogin,
                createdAt: admin.createdAt
            }
        });
    } catch (error) {
        console.error("Get admin profile error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// Admin Logout
exports.adminLogout = async (req, res) => {
    try {
        const { refresh_token } = req.body;

        if (refresh_token) {
            const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key');
            const admin = await Admin.findById(decoded.id);
            
            if (admin) {
                admin.refreshToken = null;
                await admin.save();
            }
        }

        res.json({ message: "Admin logged out successfully" });
    } catch (error) {
        console.error("Admin logout error:", error);
        res.status(500).json({ message: "Server error" });
    }
}; 