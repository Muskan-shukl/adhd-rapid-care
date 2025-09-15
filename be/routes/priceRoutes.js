const express = require('express');
const router = express.Router();
const priceController = require('../controllers/priceController');
// const authMiddleware = require('../middlewares/authMiddleware');

// Public route to get price configuration
router.get('/', priceController.getPriceConfig);

// Protected route to update price configuration for specific mode
router.put('/:mode', priceController.updatePriceConfig);

// Protected route to switch between test and live mode
router.post('/switch-mode', priceController.switchMode);

module.exports = router;
