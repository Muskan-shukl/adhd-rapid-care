const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/authMiddleware");
const { 
    createPatientProfile, 
   
} = require("../controllers/patientController");


router.post("/profile", protect, authorize('patient'), createPatientProfile);


module.exports = router;