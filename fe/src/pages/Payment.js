import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentAPI, handleAPIError } from '../services/api';

const Payment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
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
      isBestValue: true,
      priceId: 'price_1RmE7QFRtxUdrNGCJ44NM9fJ'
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
      priceId: 'price_1RmE92FRtxUdrNGCCmFVCyyj'
    }
  ];

  const handleCardClick = (planId) => {
    setSelectedPlan(planId);
    setError('');
  };

  const handlePlanSelection = async (planId) => {
    try {
      setLoading(planId);
      setError('');
      
      const plan = plans.find(p => p.id === planId);
      
      // Simulate loading delay for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Call payment API with the selected plan's priceId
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/payment/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: selectedPlan ? plans.find(p => p.id === selectedPlan).priceId : null,
          success_url: `${process.env.FRONTEND_URL || 'https://adhd.algofolks.com'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
          phone: phone, // Add phone to the request
          metadata: {
            phone: phone, // Add phone to metadata
          }
        }),
      });

      const { url } = await response.json();
      window.location = url;
    } catch (error) {
      console.error('Error:', error);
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

        {/* Plan Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {plans.map((plan) => (
            <div
              key={plan.id}
              onClick={() => handleCardClick(plan.id)}
              className={`relative bg-white rounded-xl border-2 p-8 shadow-lg transition-all duration-300 hover:shadow-xl cursor-pointer transform hover:scale-105 ${
                selectedPlan === plan.id
                  ? 'border-blue-600 shadow-blue-200'
                  : 'border-gray-200 hover:border-blue-700'
              }`}
            >
              {/* Best Value Badge or Selected Badge */}
                <div className="absolute top-6 right-6">
                {selectedPlan === plan.id ? (
                  <span className="bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full flex items-center">
                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    SELECTED
                  </span>
                ) : plan.isBestValue ? (
                  <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    BEST VALUE
                  </span>
                ) : null}
                </div>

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
                        selectedPlan === plan.id ? 'bg-blue-600' : 'bg-gray-400'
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
                onClick={(e) => {
                  e.stopPropagation(); // Prevent card click
                  handlePlanSelection(plan.id);
                }}
                disabled={loading === plan.id || (selectedPlan && selectedPlan !== plan.id)}
                className={`w-full py-4 px-6 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 ${
                  selectedPlan === plan.id
                    ? 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105'
                    : selectedPlan && selectedPlan !== plan.id
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-white border-2 border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600'
                }`}
              >
                {loading === plan.id ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Processing...</span>
                  </>
                ) : selectedPlan === plan.id ? (
                  <span>✓ Select This Plan</span>
                ) : selectedPlan && selectedPlan !== plan.id ? (
                  <span>Select Above First</span>
                ) : (
                  <span>Select Plan</span>
                )}
              </button>
            </div>
          ))}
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
