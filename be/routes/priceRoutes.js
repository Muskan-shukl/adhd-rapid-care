const express = require('express');
const router = express.Router();
const priceController = require('../controllers/priceController');
// const authMiddleware = require('../middlewares/authMiddleware');

// Public route to get price configuration
router.get('/', priceController.getPriceConfig);

// Protected route to update price configuration
router.put('/', priceController.updatePriceConfig);

module.exports = router;
