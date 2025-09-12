const express = require("express");
const router = express.Router();

const { createContact } = require("../controllers/contactController");

router.post("/new", createContact);

module.exports = router;