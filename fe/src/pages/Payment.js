import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentAPI } from '../services/api';
import { tokenManager } from '../services/tokenManager';

const Payment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');

  const isAuthenticated = tokenManager.isAuthenticated();
  const user = tokenManager.getUser();

  // Debug user data structure
  console.log('🔍 User Data Structure:', {
    user,
    userId: user?.id,
    userUnderscoreId: user?._id,
    isAuthenticated,
    userKeys: user ? Object.keys(user) : []
  });

  const plans = [
    {
      id: 'pre_assessment',
      name: 'Basic ADHD Assessment',
      price: 99,
      originalPrice: 149,
      description: 'Complete ADHD assessment with AI-powered diagnosis',
      features: [
        'Comprehensive screening questionnaire',
        'AI-powered insights and analysis',
        'Detailed assessment report',
        'Basic treatment recommendations',
        '30-day support access'
      ],
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      popular: false,
      savings: 'Save $50'
    },
    {
      id: 'full_consultation',
      name: 'Premium ADHD Care',
      price: 199,
      originalPrice: 299,
      description: 'Complete assessment + 3 months comprehensive follow-up care',
      features: [
        'Everything in Basic Assessment',
        '3 follow-up consultations',
        'Personalized treatment plan',
        'Medication guidance & management',
        'Priority support access',
        'Progress tracking tools',
        'Family consultation session'
      ],
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      popular: true,
      savings: 'Save $100'
    },
    {
      id: 'follow_up',
      name: 'Single Consultation',
      price: 49,
      originalPrice: 79,
      description: 'One-time video consultation with licensed psychiatrist',
      features: [
        '30-minute video consultation',
        'Licensed psychiatrist session',
        'Treatment recommendations',
        'Prescription management',
        'Follow-up summary report'
      ],
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      popular: false,
      savings: 'Save $30'
    }
  ];

  const handlePayment = async (planId) => {
    try {
      setLoading(true);
      setSelectedPlan(planId);
      setError('');

      // Get the correct user ID (try both id and _id)
      const patientId = user?.id || user?._id;

      console.log('🔍 Payment Debug Info:', {
        planId,
        patientId,
        isAuthenticated,
        user: user ? { id: user.id, _id: user._id, name: user.name, email: user.email } : null
      });

      // Additional debugging
      console.log('🔍 Token Debug:', {
        token: localStorage.getItem('access_token'),
        userToken: localStorage.getItem('user'),
        isAuthenticated: tokenManager.isAuthenticated(),
        userFromToken: tokenManager.getUser()
      });

      // Check if user has a patient profile
      if (!patientId) {
        console.warn('⚠️ No user ID found - user might not be authenticated');
        setError('Please log in to continue with payment.');
        setLoading(false);
        return;
      }

      const { url } = await paymentAPI.createCheckoutSession({
        type: planId,
        patientId: patientId,
        successUrl: `${window.location.origin}/payment/success`,
        cancelUrl: `${window.location.origin}/payment/cancel`
      });

      if (url) {
        window.location.href = url;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError(err?.response?.data?.error || 'Payment failed. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-100 text-blue-800 text-sm font-medium mb-4">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Trusted by 10,000+ patients
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose Your ADHD Care Plan
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get the personalized ADHD care you deserve. All plans include expert consultation and ongoing support.
          </p>
          {isAuthenticated && (
            <div className="mt-6 inline-flex items-center px-4 py-2 rounded-full bg-green-100 text-green-800 text-sm font-medium">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Welcome back, <strong>{user?.name}</strong>! Your payment will be linked to your account.
              {process.env.NODE_ENV === 'development' && (
                <span className="ml-2 text-xs">(ID: {user?.id || user?._id || 'Not found'})</span>
              )}
            </div>
          )}
          
          {/* Debug info for development */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-xs">
              <strong>Debug Info:</strong>
              <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
              <div>User ID: {user?.id || 'Not found'}</div>
              <div>User _id: {user?._id || 'Not found'}</div>
              <div>User Keys: {user ? Object.keys(user).join(', ') : 'No user'}</div>
            </div>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex">
              <svg className="w-5 h-5 text-red-400 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <div>
                <h3 className="text-sm font-medium text-red-800">Payment Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
                plan.popular 
                  ? 'ring-2 ring-green-500 scale-105' 
                  : 'hover:ring-2 hover:ring-gray-300'
              } ${plan.bgColor} ${plan.borderColor} border-2`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg">
                    Most Popular
                  </span>
                </div>
              )}

              {/* Savings Badge */}
              <div className="absolute -top-2 -right-2">
                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                  {plan.savings}
                </span>
              </div>

              {/* Card Header */}
              <div className={`bg-gradient-to-r ${plan.color} text-white p-8 rounded-t-2xl`}>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-lg ml-2 opacity-90">AUD</span>
                  {plan.originalPrice && (
                    <span className="text-lg ml-3 line-through opacity-75">${plan.originalPrice}</span>
                  )}
                </div>
                <p className="text-blue-100 text-sm leading-relaxed">{plan.description}</p>
              </div>

              {/* Card Body */}
              <div className="p-8">
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <span className="text-gray-700 font-medium">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Action Button */}
                <button
                  onClick={() => handlePayment(plan.id)}
                  disabled={loading && selectedPlan === plan.id}
                  className={`w-full py-4 px-6 rounded-xl font-semibold text-lg transition-all duration-200 transform hover:scale-105 ${
                    loading && selectedPlan === plan.id
                      ? 'bg-gray-400 cursor-not-allowed'
                      : `bg-gradient-to-r ${plan.color} hover:shadow-lg`
                  } text-white`}
                >
                  {loading && selectedPlan === plan.id ? (
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </div>
                  ) : (
                    'Choose This Plan'
                  )}
                </button>

                {/* Security Note */}
                <p className="text-xs text-gray-500 text-center mt-4">
                  🔒 Secure payment powered by Stripe
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-16 text-center">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Licensed Professionals</h3>
              <p className="text-sm text-gray-600">All consultations with certified psychiatrists</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Secure & Private</h3>
              <p className="text-sm text-gray-600">HIPAA compliant with bank-level security</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Money Back Guarantee</h3>
              <p className="text-sm text-gray-600">30-day satisfaction guarantee</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
