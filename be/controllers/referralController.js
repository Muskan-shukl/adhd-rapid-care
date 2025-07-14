const Referral = require('../models/Referral');
const User = require('../models/user');
const PatientProfile = require('../models/PatientProfile');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/referrals/';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename: userid_timestamp_originalname
    const uniqueName = `${req.user.id}_${Date.now()}_${file.originalname}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF, JPG, JPEG, PNG
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, JPG, JPEG, and PNG files are allowed.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Middleware to handle file upload
exports.uploadMiddleware = upload.single('referralDocument');


// Upload GP referral
exports.uploadReferral = async (req, res) => {
  try {
    const { gpName, gpProviderNumber, referralDate } = req.body;
    const userId = req.user.id;

    // Validation
    if (!gpName || !gpProviderNumber || !referralDate) {
      return res.status(400).json({ 
        error: 'GP name, provider number, and referral date are required' 
      });
    }

    if (!req.file) {
      return res.status(400).json({ 
        error: 'Referral document is required' 
      });
    }

    // Validate referral date (not in future, not older than 12 months)
    const refDate = new Date(referralDate);
    const now = new Date();
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setFullYear(twelveMonthsAgo.getFullYear() - 1);

    if (refDate > now) {
      return res.status(400).json({ 
        error: 'Referral date cannot be in the future' 
      });
    }

    if (refDate < twelveMonthsAgo) {
      return res.status(400).json({ 
        error: 'Referral cannot be older than 12 months' 
      });
    }

    // Check if patient already has an active referral
    const existingReferral = await Referral.findActiveForPatient(userId);
    if (existingReferral) {
      // Archive the old referral
      existingReferral.status = 'expired';
      existingReferral.canBook = false;
      await existingReferral.save();
    }

    // Get file extension
    const fileExtension = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    
    // Create referral record
    const referral = await Referral.create({
      patient: userId,
      gpName: gpName.trim(),
      gpProviderNumber: gpProviderNumber.trim().toUpperCase(),
      referralDate: refDate,
      documentUrl: req.file.path,
      documentFileName: req.file.originalname,
      documentFileSize: req.file.size,
      documentFileType: fileExtension === 'jpg' ? 'jpeg' : fileExtension,
      status: 'pending',
      canBook: false
    });

    console.log('✅ Referral uploaded:', referral._id);

    res.status(201).json({
      message: 'Referral uploaded successfully',
      referral: {
        id: referral._id,
        gpName: referral.gpName,
        gpProviderNumber: referral.gpProviderNumber,
        referralDate: referral.referralDate,
        status: referral.status,
        canBook: referral.canBook,
        expiryDate: referral.expiryDate
      }
    });

  } catch (error) {
    console.error('❌ Referral upload error:', error);
    
    // Clean up uploaded file if database operation failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation failed',
        details: Object.values(error.errors).map(e => e.message)
      });
    }

    res.status(500).json({ 
      error: 'Failed to upload referral',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};



// Get patient's referral status
exports.getReferralStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    
    const referral = await Referral.findOne({ patient: userId })
      .sort({ createdAt: -1 })
      .populate('verifiedBy', 'name');

    if (!referral) {
      return res.json({
        hasReferral: false,
        canBook: false,
        message: 'No referral uploaded. Please upload a GP referral to book your session.'
      });
    }

    res.json({
      hasReferral: true,
      canBook: referral.canBook,
      referral: {
        id: referral._id,
        gpName: referral.gpName,
        gpProviderNumber: referral.gpProviderNumber,
        referralDate: referral.referralDate,
        status: referral.status,
        isVerified: referral.isVerified,
        verificationDate: referral.verificationDate,
        verifiedBy: referral.verifiedBy,
        rejectionReason: referral.rejectionReason,
        expiryDate: referral.expiryDate,
        isExpired: referral.isExpired,
        canBook: referral.canBook
      }
    });

  } catch (error) {
    console.error('❌ Get referral status error:', error);
    res.status(500).json({ 
      error: 'Failed to get referral status' 
    });
  }
};

// Get pending referrals for psychiatrist verification
// Only show referrals from patients who have booked sessions with this doctor
exports.getPendingReferrals = async (req, res) => {
  try {
    // Only psychiatrists can access this
    if (req.user.role !== 'psychiatrist') {
      return res.status(403).json({ 
        error: 'Access denied. Only psychiatrists can view pending referrals.' 
      });
    }

    const doctorId = req.user.id;
    const Session = require('../models/Session');

    // Find all patients who have booked sessions with this doctor
    const doctorSessions = await Session.find({ 
      doctorId: doctorId 
    }).distinct('patientId');

    // Find pending referrals only from these patients
    const pendingReferrals = await Referral.find({
      patient: { $in: doctorSessions },
      status: 'pending',
      expiryDate: { $gt: new Date() }
    }).populate('patient', 'name email');

    res.json({
      count: pendingReferrals.length,
      referrals: pendingReferrals.map(ref => ({
        id: ref._id,
        patient: {
          id: ref.patient._id,
          name: ref.patient.name,
          email: ref.patient.email
        },
        gpName: ref.gpName,
        gpProviderNumber: ref.gpProviderNumber,
        referralDate: ref.referralDate,
        documentFileName: ref.documentFileName,
        documentFileType: ref.documentFileType,
        documentFileSize: ref.documentFileSize,
        uploadedAt: ref.createdAt,
        expiryDate: ref.expiryDate
      }))
    });

  } catch (error) {
    console.error('❌ Get pending referrals error:', error);
    res.status(500).json({ 
      error: 'Failed to get pending referrals' 
    });
  }
};

// Get referral document (for psychiatrist to view)
exports.getReferralDocument = async (req, res) => {
  try {
    const { referralId } = req.params;

    // Only psychiatrists can view documents
    if (req.user.role !== 'psychiatrist') {
      return res.status(403).json({ 
        error: 'Access denied. Only psychiatrists can view referral documents.' 
      });
    }

    const referral = await Referral.findById(referralId);
    if (!referral) {
      return res.status(404).json({ error: 'Referral not found' });
    }

    // Check if file exists
    if (!fs.existsSync(referral.documentUrl)) {
      return res.status(404).json({ error: 'Referral document file not found' });
    }

    // Set appropriate content type
    const contentTypes = {
      pdf: 'application/pdf',
      jpeg: 'image/jpeg',
      jpg: 'image/jpeg',
      png: 'image/png'
    };

    const contentType = contentTypes[referral.documentFileType] || 'application/octet-stream';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${referral.documentFileName}"`);
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    
    // Stream the file
    const fileStream = fs.createReadStream(referral.documentUrl);
    fileStream.pipe(res);

  } catch (error) {
    console.error('❌ Get referral document error:', error);
    res.status(500).json({ 
      error: 'Failed to get referral document' 
    });
  }
};

// Verify referral (psychiatrist action)
exports.verifyReferral = async (req, res) => {
  try {
    const { referralId } = req.params;
    const { notes } = req.body;
    const psychiatristId = req.user.id;

    // Only psychiatrists can verify
    if (req.user.role !== 'psychiatrist') {
      return res.status(403).json({ 
        error: 'Access denied. Only psychiatrists can verify referrals.' 
      });
    }

    const referral = await Referral.findById(referralId);
    if (!referral) {
      return res.status(404).json({ error: 'Referral not found' });
    }

    if (referral.isVerified) {
      return res.status(400).json({ error: 'Referral is already verified' });
    }

    // Verify the referral
    await referral.verify(psychiatristId, notes);

    console.log('✅ Referral verified:', referralId);

    res.json({
      message: 'Referral verified successfully',
      referral: {
        id: referral._id,
        status: referral.status,
        isVerified: referral.isVerified,
        canBook: referral.canBook,
        verificationDate: referral.verificationDate,
        verificationNotes: referral.verificationNotes
      }
    });

  } catch (error) {
    console.error('❌ Verify referral error:', error);
    
    if (error.message === 'Cannot verify expired referral') {
      return res.status(400).json({ error: error.message });
    }

    res.status(500).json({ 
      error: 'Failed to verify referral' 
    });
  }
};

// Reject referral (psychiatrist action)
exports.rejectReferral = async (req, res) => {
  try {
    const { referralId } = req.params;
    const { reason } = req.body;
    const psychiatristId = req.user.id;

    // Only psychiatrists can reject
    if (req.user.role !== 'psychiatrist') {
      return res.status(403).json({ 
        error: 'Access denied. Only psychiatrists can reject referrals.' 
      });
    }

    if (!reason || reason.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Rejection reason is required' 
      });
    }

    const referral = await Referral.findById(referralId);
    if (!referral) {
      return res.status(404).json({ error: 'Referral not found' });
    }

    if (referral.isVerified) {
      return res.status(400).json({ error: 'Cannot reject a verified referral' });
    }

    // Reject the referral
    await referral.reject(psychiatristId, reason.trim());

    console.log('✅ Referral rejected:', referralId);

    res.json({
      message: 'Referral rejected',
      referral: {
        id: referral._id,
        status: referral.status,
        isVerified: referral.isVerified,
        canBook: referral.canBook,
        rejectionReason: referral.rejectionReason,
        verificationDate: referral.verificationDate
      }
    });

  } catch (error) {
    console.error('❌ Reject referral error:', error);
    res.status(500).json({ 
      error: 'Failed to reject referral' 
    });
  }
}; 