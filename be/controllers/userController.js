const bcrypt = require("bcryptjs");
const User = require("../models/User");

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

        
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

    
        const user = await User.create({
            email,
            passwordHash,
            role,
            timezone,
        });

      
        res.status(201).json({
           
            email: user.email,
            role: user.role,
            timezone: user.timezone,
            createdAt: user.createdAt,
        });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
