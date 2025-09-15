const Price = require('../models/Price');

// Get or create price configuration
const getPriceConfig = async (req, res) => {
  try {
    let priceConfig = await Price.findOne();
    
    if (!priceConfig) {
      // Create default configuration if none exists
      priceConfig = new Price({
        weeklyPriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_WEEKLY || '',
        monthlyPriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_MONTHLY || '',
        reschedulePriceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_RESCHEDULE_SESSION || ''
      });
      await priceConfig.save();
    }

    res.json({
      success: true,
      data: priceConfig
    });
  } catch (error) {
    console.error('Error fetching price config:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update price configuration
const updatePriceConfig = async (req, res) => {
  try {
    const { weeklyPriceId, monthlyPriceId, reschedulePriceId } = req.body;

    let priceConfig = await Price.findOne();
    
    if (!priceConfig) {
      // Create new configuration
      priceConfig = new Price({
        weeklyPriceId,
        monthlyPriceId,
        reschedulePriceId
      });
    } else {
      // Update existing configuration
      priceConfig.weeklyPriceId = weeklyPriceId;
      priceConfig.monthlyPriceId = monthlyPriceId;
      priceConfig.reschedulePriceId = reschedulePriceId;
    }

    await priceConfig.save();

    res.json({
      success: true,
      message: 'Price configuration updated successfully',
      data: priceConfig
    });
  } catch (error) {
    console.error('Error updating price config:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getPriceConfig,
  updatePriceConfig
};
