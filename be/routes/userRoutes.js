const express = require("express");
const router = express.Router();
const { registerUser } = require("../controllers/userController");

// Route for signup
router.post("/signup", registerUser);

module.exports = router;
