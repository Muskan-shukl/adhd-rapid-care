const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middlewares/authMiddleware');
const {
  createPatientProfile,
  getMyProfile,
  updateProfile,
  uploadProfileImage,
  getNotifications,
  getSessions,
  getPatientAssignedPsychiatrist,
  getAssignedNurse
} = require('../controllers/patientController');

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/images/';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only images
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Protected routes
router.post('/profile', protect, createPatientProfile);
router.get('/my-profile', protect, getMyProfile);
router.put('/my-profile', protect, updateProfile);
router.post('/upload-profile-image', protect, upload.single('profileImage'), uploadProfileImage);
router.get('/:patientId/notifications', protect, getNotifications);
router.get('/:patientId/sessions', protect, getSessions);
router.get('/:patientId/assigned-psychiatrist', protect, getPatientAssignedPsychiatrist);
router.get('/:patientId/assigned-nurse', protect, getAssignedNurse);

module.exports = router;