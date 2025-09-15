const Price = require('../models/Price');

// Get current price configuration based on mode
const getPriceConfig = async (req, res) => {
  try {
    let priceConfig = await Price.findOne();
    
    if (!priceConfig) {
      // Create default configuration if none exists
      priceConfig = new Price({
        testMode: {
          weeklyPriceId: 'test_weekly_price_id',
          monthlyPriceId: 'test_monthly_price_id',
          reschedulePriceId: 'test_reschedule_price_id',
          stripeSecretKey: 'sk_test_...',
          stripePublishableKey: 'pk_test_...',
          stripeWebhookSecret: 'whsec_test_...'
        },
        liveMode: {
          weeklyPriceId: 'live_weekly_price_id',
          monthlyPriceId: 'live_monthly_price_id',
          reschedulePriceId: 'live_reschedule_price_id',
          stripeSecretKey: 'sk_live_...',
          stripePublishableKey: 'pk_live_...',
          stripeWebhookSecret: 'whsec_live_...'
        },
        currentMode: 'test'
      });
      await priceConfig.save();
    }

    // Return current mode configuration
    const currentConfig = priceConfig.currentMode === 'test' ? priceConfig.testMode : priceConfig.liveMode;
    
    res.json({
      success: true,
      data: {
        ...currentConfig,
        currentMode: priceConfig.currentMode,
        testMode: priceConfig.testMode,
        liveMode: priceConfig.liveMode
      }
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

// Update price configuration for specific mode
const updatePriceConfig = async (req, res) => {
  try {
    const { 
      mode, // 'test' or 'live'
      weeklyPriceId, 
      monthlyPriceId, 
      reschedulePriceId,
      stripeSecretKey,
      stripePublishableKey,
      stripeWebhookSecret
    } = req.body;

    if (!mode || !['test', 'live'].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: 'Mode must be either "test" or "live"'
      });
    }

    let priceConfig = await Price.findOne();
    
    if (!priceConfig) {
      // Create new configuration
      priceConfig = new Price({
        testMode: {
          weeklyPriceId: '',
          monthlyPriceId: '',
          reschedulePriceId: '',
          stripeSecretKey: '',
          stripePublishableKey: '',
          stripeWebhookSecret: ''
        },
        liveMode: {
          weeklyPriceId: '',
          monthlyPriceId: '',
          reschedulePriceId: '',
          stripeSecretKey: '',
          stripePublishableKey: '',
          stripeWebhookSecret: ''
        },
        currentMode: 'test'
      });
    }

    // Update the specified mode
    if (mode === 'test') {
      priceConfig.testMode.weeklyPriceId = weeklyPriceId;
      priceConfig.testMode.monthlyPriceId = monthlyPriceId;
      priceConfig.testMode.reschedulePriceId = reschedulePriceId;
      priceConfig.testMode.stripeSecretKey = stripeSecretKey;
      priceConfig.testMode.stripePublishableKey = stripePublishableKey;
      priceConfig.testMode.stripeWebhookSecret = stripeWebhookSecret;
    } else {
      priceConfig.liveMode.weeklyPriceId = weeklyPriceId;
      priceConfig.liveMode.monthlyPriceId = monthlyPriceId;
      priceConfig.liveMode.reschedulePriceId = reschedulePriceId;
      priceConfig.liveMode.stripeSecretKey = stripeSecretKey;
      priceConfig.liveMode.stripePublishableKey = stripePublishableKey;
      priceConfig.liveMode.stripeWebhookSecret = stripeWebhookSecret;
    }

    await priceConfig.save();

    res.json({
      success: true,
      message: `${mode} mode configuration updated successfully`,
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

// Switch between test and live mode
const switchMode = async (req, res) => {
  try {
    const { mode } = req.body;

    if (!mode || !['test', 'live'].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: 'Mode must be either "test" or "live"'
      });
    }

    let priceConfig = await Price.findOne();
    
    if (!priceConfig) {
      return res.status(404).json({
        success: false,
        message: 'Price configuration not found'
      });
    }

    priceConfig.currentMode = mode;
    await priceConfig.save();

    res.json({
      success: true,
      message: `Switched to ${mode} mode`,
      data: {
        currentMode: priceConfig.currentMode,
        currentConfig: mode === 'test' ? priceConfig.testMode : priceConfig.liveMode
      }
    });
  } catch (error) {
    console.error('Error switching mode:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  getPriceConfig,
  updatePriceConfig,
  switchMode
};
