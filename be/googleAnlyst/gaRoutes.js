const purchaseHandle = require("./gaPurchase.js")
const express = require('express')
const router = express.Router();

router.post("/purchase", purchaseHandle);

module.exports = router; 