'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';

const PriceManagement = () => {
  const [priceConfig, setPriceConfig] = useState({
    weeklyPriceId: '',
    monthlyPriceId: '',
    reschedulePriceId: ''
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
      
      if (data.success) {
        setPriceConfig(data.data);
      } else {
        toast.error('Failed to fetch price configuration');
      }
    } catch (error) {
      console.error('Error fetching price config:', error);
      toast.error('Error fetching price configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/prices`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(priceConfig)
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success('Price configuration updated successfully');
        setPriceConfig(data.data);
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
    setPriceConfig(prev => ({
      ...prev,
      [field]: value
    }));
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Price ID Management</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weekly Plan Price ID
                  </label>
                  <input
                    type="text"
                    value={priceConfig.weeklyPriceId}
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
                    value={priceConfig.monthlyPriceId}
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
                    value={priceConfig.reschedulePriceId}
                    onChange={(e) => handleChange('reschedulePriceId', e.target.value)}
                    className="w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="price_xxxxxxxxxxxxx"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Update Price IDs'}
                </button>
              </div>
            </form>

            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Current Configuration</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Weekly:</span>
                  <span className="font-mono text-gray-600">{priceConfig.weeklyPriceId || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Monthly:</span>
                  <span className="font-mono text-gray-600">{priceConfig.monthlyPriceId || 'Not set'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Reschedule:</span>
                  <span className="font-mono text-gray-600">{priceConfig.reschedulePriceId || 'Not set'}</span>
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
