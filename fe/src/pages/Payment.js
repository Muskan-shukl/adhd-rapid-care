import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentAPI, handleAPIError } from '../services/api';

const Payment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null); // ⬅️ NEW
  const [error, setError] = useState('');
  const [phone, setPhone] = useState('');

  const plans = [
    {
      id: 'monthly',
      title: 'Monthly Care Plan',
      price: '$79',
      period: '/month',
      description: 'Most cost-effective, continuous care.',
      features: [
        '1 Nurse session per billing cycle',
        'Weekly SMS check-ins',
        'Monthly AI analysis',
        'Secure nurse consultation',
        'Personalized insights dashboard'
      ],
      priceId: 'price_1RmE7QFRtxUdrNGCJ44NM9fJ'
    },
    {
      id: 'weekly',
      title: 'Weekly Care Plan',
      price: '$20',
      period: '/week',
      description: 'Short-term, flexible support.',
      features: [
        '1 ADHD nurse session per billing cycle',
        'Weekly SMS check-ins',
        'Monthly AI analysis',
        'Video or phone nurse consultation',
        'Personalized insights dashboard'
      ],
      priceId: 'price_1RnJRDFRtxUdrNGCKCvbUIug'
    }
  ];

  const handlePlanSelection = async (planId) => {
    try {
      setLoading(planId);
      setSelectedPlan(planId);
      setError('');

      const plan = plans.find(p => p.id === planId);

      const paymentResult = await paymentAPI.createCheckoutSession({
        priceId: plan.priceId,
        success_url: `${process.env.FRONTEND_URL || 'https://adhd.algofolks.com'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/payment/cancel`
      });

      window.location.href = paymentResult.url;
    } catch (err) {
      setError(handleAPIError(err, 'Payment initialization failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4 py-8">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Choose Your ADHD Care Plan
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Select a subscription that fits your needs and start personalized care today.
          </p>
        </div>

        {/* Plan Card */}
        <div className="grid md:grid-cols-1 gap-8 mb-8">
          <div className="relative bg-white rounded-xl border-2 p-8 shadow-lg">
            <div className="absolute top-6 right-6">
              <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                BEST VALUE
              </span>
            </div>

            {/* Title */}
            <h3 className="text-2xl font-bold text-gray-900 mb-2 text-center">
              Your ADHD Care Plan
            </h3>

            {/* Shared Description */}
            <p className="text-gray-600 mb-1 text-center">
              Select weekly or monthly payment and start your personalized care today
            </p>

            <p className="text-gray-600 text-center mb-3">
              All plans include access to nurse sessions, SMS tracking, AI analysis and personalized support
            </p>


            {/* Features */}
            <ul className="space-y-3 mb-8">
              {plans[0].features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <div className="w-5 h-5 bg-blue-600 rounded-full mr-3 mt-0.5 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            {/* Buttons Container with Fixed Height */}
            <div className="space-y-6">
              {/* Buttons Grid */}
              <div className="grid sm:grid-cols-2 gap-4">
                <button
                  onMouseEnter={() => setHoveredPlan('monthly')}
                  onMouseLeave={() => setHoveredPlan(null)}
                  onClick={() => handlePlanSelection('monthly')}
                  disabled={loading === 'monthly'}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-white ${
                    loading === 'monthly'
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 transition-colors duration-150'
                  }`}
                >
                  {loading === 'monthly' ? 'Processing...' : 'Choose $79/month'}
                </button>

                <button
                  onMouseEnter={() => setHoveredPlan('weekly')}
                  onMouseLeave={() => setHoveredPlan(null)}
                  onClick={() => handlePlanSelection('weekly')}
                  disabled={loading === 'weekly'}
                  className={`w-full py-4 px-6 rounded-lg font-semibold text-white ${
                    loading === 'weekly'
                      ? 'bg-indigo-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 transition-colors duration-150'
                  }`}
                >
                  {loading === 'weekly' ? 'Processing...' : 'Choose $20/week'}
                </button>
              </div>

              {/* Fixed Height Message Container */}
              <div className="h-8 text-center">
                {hoveredPlan === 'monthly' && (
                  <p className="text-green-700 font-medium animate-fade-in">
                    Your card will be charged $79 every month.
                  </p>
                )}
                {hoveredPlan === 'weekly' && (
                  <p className="text-green-700 font-medium animate-fade-in">
                    Your card will be charged $20 each week.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-center">
            {error}
          </div>
        )}

        {/* Footer Note */}
        <div className="text-center">
          <p className="text-lg text-gray-600 bg-white/70 backdrop-blur-sm rounded-lg py-3 px-6 inline-block">
            You can cancel or change your plan at any time from your patient portal.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
