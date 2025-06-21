const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ADHDRapidCare@2025');

      // Get user from token
      req.user = await User.findById(decoded.id).select('-passwordHash -refreshToken');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized - user not found' });
      }

      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired' });
      }
      res.status(401).json({ message: 'Not authorized - token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized - no token' });
  }
};

// Admin-specific protection middleware
const protectAdmin = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if token has admin role
      if (decoded.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized - admin access required' });
      }

      // Get admin from token (User model now)
      req.user = await User.findById(decoded.id).select('-passwordHash -refreshToken');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized - admin not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized - token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized - no token' });
  }
};

// Admin middleware
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as admin' });
  }
};

// Role-based middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: `User role ${req.user.role} is not authorized to access this route` 
      });
    }

    next();
  };
};

module.exports = { protect, protectAdmin, admin, authorize }; 