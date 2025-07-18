import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentAPI, handleAPIError } from '../services/api';

const Payment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');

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
      isBestValue: true,
      priceId: 'price_monthly_plan' // Replace with actual Stripe price ID
    },
    {
      id: 'weekly',
      title: 'Weekly Care Plan',
      price: '$29',
      period: '/week',
      description: 'Short-term, flexible support.',
      features: [
        '1 Nurse session per billing cycle',
        'Weekly SMS check-ins',
        'Monthly AI analysis',
        'Secure nurse consultation',
        'Personalized insights dashboard'
      ],
      isBestValue: false,
      priceId: 'price_weekly_plan' // Replace with actual Stripe price ID
    }
  ];

  const handlePlanSelection = async (planId) => {
    try {
      setLoading(true);
      setError('');
      
      const selectedPlanData = plans.find(plan => plan.id === planId);
      
      // Call payment API with the selected plan's priceId
      const paymentResult = await paymentAPI.createCheckoutSession({
        priceId: 'price_1RfaFIFRtxUdrNGCbtID54fa',
        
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
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your ADHD Care Plan
          </h1>
          <p className="text-lg text-gray-600">
            Select a subscription that fits your needs and start personalized care today.
          </p>
        </div>

        {/* Plan Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-xl border-2 p-8 shadow-sm transition-all duration-200 hover:shadow-md ${
                plan.isBestValue 
                  ? 'border-blue-600' 
                  : 'border-gray-200'
              }`}
            >
              {/* Best Value Badge - Inside the card */}
              {plan.isBestValue && (
                <div className="absolute top-6 right-6">
                  <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    BEST VALUE
                  </span>
                </div>
              )}

              {/* Plan Title */}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                {plan.title}
              </h3>

              {/* Price */}
              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">
                  {plan.price}
                </span>
                <span className="text-lg text-gray-500 ml-1">
                  {plan.period}
                </span>
              </div>

              {/* Description */}
              <p className="text-gray-600 mb-6">
                {plan.description}
              </p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <div
                      className={`w-5 h-5 rounded-full mr-3 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                        plan.isBestValue ? 'bg-blue-600' : 'bg-gray-400'
                      }`}
                    >
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        viewBox="0 0 24 24"
                      >
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Select Button */}
              <button
                onClick={() => handlePlanSelection(plan.id)}
                disabled={loading === plan.id}
                className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors duration-200 ${
                  plan.isBestValue
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {loading === plan.id ? 'Processing...' : 'Select Plan'}
              </button>
            </div>
          ))}
        </div>

        {/* Footer Note */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            You can cancel or change your plan at any time from your patient portal.
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-center">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default Payment;
