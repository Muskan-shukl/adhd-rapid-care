const express = require("express");
const router = express.Router();

const { createPatientProfile } = require("../controllers/patientController");

router.post("/profile", createPatientProfile); 

module.exports = router;