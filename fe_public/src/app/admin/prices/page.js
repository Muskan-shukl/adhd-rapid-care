'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const PriceManagement = () => {
  const [currentMode, setCurrentMode] = useState('test');
  const [priceConfig, setPriceConfig] = useState({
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
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPriceConfig();
  }, []);

  const fetchPriceConfig = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/prices`);
      const data = await response.json();
      
      if (data.success && data.data) {
        setPriceConfig({
          testMode: data.data.testMode || {
            weeklyPriceId: '',
            monthlyPriceId: '',
            reschedulePriceId: '',
            stripeSecretKey: '',
            stripePublishableKey: '',
            stripeWebhookSecret: ''
          },
          liveMode: data.data.liveMode || {
            weeklyPriceId: '',
            monthlyPriceId: '',
            reschedulePriceId: '',
            stripeSecretKey: '',
            stripePublishableKey: '',
            stripeWebhookSecret: ''
          }
        });
        setCurrentMode(data.data.currentMode || 'test');
      } else {
        toast.error('Failed to fetch price configuration');
        // Set default empty configuration
        setPriceConfig({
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
          }
        });
      }
    } catch (error) {
      console.error('Error fetching price config:', error);
      toast.error('Error fetching price configuration');
      // Set default empty configuration
      setPriceConfig({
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
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleModeSwitch = async (mode) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/prices/switch-mode`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ mode })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setCurrentMode(mode);
        toast.success(`Switched to ${mode} mode`);
        fetchPriceConfig(); // Refresh data
      } else {
        toast.error(data.message || 'Failed to switch mode');
      }
    } catch (error) {
      console.error('Error switching mode:', error);
      toast.error('Error switching mode');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const currentConfig = priceConfig[currentMode === 'test' ? 'testMode' : 'liveMode'];
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/prices/${currentMode}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          mode: currentMode,
          ...currentConfig
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success(`${currentMode} mode configuration updated successfully`);
        fetchPriceConfig(); // Refresh data
      } else {
        toast.error(data.message || 'Failed to update price configuration');
      }
    } catch (error) {
      console.error('Error updating price config:', error);
      toast.error('Error updating price configuration');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field, value) => {
    const modeKey = currentMode === 'test' ? 'testMode' : 'liveMode';
    setPriceConfig(prev => ({
      ...prev,
      [modeKey]: {
        ...prev[modeKey],
        [field]: value
      }
    }));
  };

  const getCurrentConfig = () => {
    const modeKey = currentMode === 'test' ? 'testMode' : 'liveMode';
    return priceConfig[modeKey] || {
      weeklyPriceId: '',
      monthlyPriceId: '',
      reschedulePriceId: '',
      stripeSecretKey: '',
      stripePublishableKey: '',
      stripeWebhookSecret: ''
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Stripe Configuration Management</h1>
              
              {/* Mode Switch */}
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-gray-700">Mode:</span>
                <div className="flex bg-gray-200 rounded-lg p-1">
                  <button
                    onClick={() => handleModeSwitch('test')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      currentMode === 'test'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Test Mode
                  </button>
                  <button
                    onClick={() => handleModeSwitch('live')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      currentMode === 'live'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Live Mode
                  </button>
                </div>
              </div>
            </div>

            {/* Current Mode Indicator */}
            <div className={`mb-6 p-4 rounded-lg ${
              currentMode === 'test' ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'
            }`}>
              <div className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-3 ${
                  currentMode === 'test' ? 'bg-yellow-500' : 'bg-green-500'
                }`}></div>
                <span className={`font-medium ${
                  currentMode === 'test' ? 'text-yellow-800' : 'text-green-800'
                }`}>
                  Currently in {currentMode.toUpperCase()} mode
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Price IDs Section */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Price IDs</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weekly Plan Price ID
                    </label>
                    <input
                      type="text"
                      value={getCurrentConfig().weeklyPriceId}
                      onChange={(e) => handleChange('weeklyPriceId', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="price_xxxxxxxxxxxxx"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monthly Plan Price ID
                    </label>
                    <input
                      type="text"
                      value={getCurrentConfig().monthlyPriceId}
                      onChange={(e) => handleChange('monthlyPriceId', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="price_xxxxxxxxxxxxx"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reschedule Session Price ID
                    </label>
                    <input
                      type="text"
                      value={getCurrentConfig().reschedulePriceId}
                      onChange={(e) => handleChange('reschedulePriceId', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="price_xxxxxxxxxxxxx"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Stripe Keys Section */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Stripe Keys</h2>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stripe Secret Key
                    </label>
                    <input
                      type="password"
                      value={getCurrentConfig().stripeSecretKey}
                      onChange={(e) => handleChange('stripeSecretKey', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="sk_live_... or sk_test_..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stripe Publishable Key
                    </label>
                    <input
                      type="text"
                      value={getCurrentConfig().stripePublishableKey}
                      onChange={(e) => handleChange('stripePublishableKey', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="pk_live_... or pk_test_..."
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Stripe Webhook Secret
                    </label>
                    <input
                      type="password"
                      value={getCurrentConfig().stripeWebhookSecret}
                      onChange={(e) => handleChange('stripeWebhookSecret', e.target.value)}
                      className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="whsec_..."
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : `Update ${currentMode.toUpperCase()} Configuration`}
                </button>
              </div>
            </form>

            {/* Configuration Summary */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Test Mode Summary */}
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="text-lg font-medium text-yellow-800 mb-2">Test Mode Configuration</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Weekly:</span>
                    <span className="font-mono text-gray-600">{priceConfig.testMode?.weeklyPriceId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Monthly:</span>
                    <span className="font-mono text-gray-600">{priceConfig.testMode?.monthlyPriceId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Reschedule:</span>
                    <span className="font-mono text-gray-600">{priceConfig.testMode?.reschedulePriceId || 'Not set'}</span>
                  </div>
                </div>
              </div>

              {/* Live Mode Summary */}
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="text-lg font-medium text-green-800 mb-2">Live Mode Configuration</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">Weekly:</span>
                    <span className="font-mono text-gray-600">{priceConfig.liveMode?.weeklyPriceId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Monthly:</span>
                    <span className="font-mono text-gray-600">{priceConfig.liveMode?.monthlyPriceId || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Reschedule:</span>
                    <span className="font-mono text-gray-600">{priceConfig.liveMode?.reschedulePriceId || 'Not set'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceManagement;
