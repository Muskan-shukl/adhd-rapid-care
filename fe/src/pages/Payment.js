import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  paymentAPI, 
  bookingAPI,
  canProceedWithBooking,
  savePendingBooking,
  validateBookingData,
  handleAPIError,
  completeBookingFlow
} from '../services/api';
import { tokenManager } from '../services/tokenManager';

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');

  const isAuthenticated = tokenManager.isAuthenticated();
  const user = tokenManager.getUser();

  // Booking info from DoctorDetails or redirect
  const booking = location.state;

  // Check authentication on component mount
  useEffect(() => {
    if (!canProceedWithBooking()) {
      // Save current booking data and redirect to login
      if (booking) {
        // Map frontend fields to backend-required fields
        const mappedBooking = {
          ...booking,
          date: booking.selectedDate || booking.date,
          startTime: booking.selectedTime || booking.startTime,
          endTime: booking.selectedEndTime || booking.endTime,
        };
        // Check for all required fields
        const requiredFields = ['doctorId', 'patientId', 'date', 'startTime', 'endTime'];
        const missing = requiredFields.filter(f => !mappedBooking[f]);
        if (missing.length === 0) {
          savePendingBooking({
            ...mappedBooking,
            redirectTo: '/payment'
          });
          console.log('✅ Saved pending booking:', { ...mappedBooking, redirectTo: '/payment' });
        } else {
          console.error('❌ Missing fields in booking, not saving:', missing, mappedBooking);
        }
      }
      navigate('/login');
      return;
    }

    // If no booking data, redirect back to doctor list
    if (!booking) {
      navigate('/doctors');
      return;
    }
  }, [isAuthenticated, user, booking, navigate]);

  // Debug user data structure
  console.log('🔍 User Data Structure:', {
    user,
    userId: user?.id,
    userUnderscoreId: user?._id,
    isAuthenticated,
    userKeys: user ? Object.keys(user) : []
  });

  // Always use mapped fields for payment flow
  const mappedBooking = {
    ...booking,
    date: booking.selectedDate || booking.date,
    startTime: booking.selectedTime || booking.startTime,
    endTime: booking.selectedEndTime || booking.endTime,
  };

  const handlePayment = async (planId) => {
    try {
      setLoading(true);
      setSelectedPlan(planId);
      setError('');

      // Use the reusable complete booking flow function
      await completeBookingFlow(mappedBooking, planId, navigate);

    } catch (err) {
      setError(handleAPIError(err, 'Payment initialization failed. Please try again.'));
      setLoading(false);
    }
  };

  // If not authenticated or no booking, show loading
  if (!isAuthenticated || !user || !booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading payment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Booking</h1>
          <p className="text-gray-600">Choose your consultation type and complete payment</p>
        </div>

        

        {/* Payment Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            {
              id: 'pre_assessment',
              name: 'Pre-Assessment',
              price: 99,
              description: 'Initial screening and assessment',
              features: ['ADHD screening', 'Initial consultation', 'Basic recommendations']
            },
            {
              id: 'full_consultation',
              name: 'Full Consultation',
              price: 199,
              description: 'Comprehensive evaluation and treatment plan',
              features: ['Complete assessment', 'Treatment plan', 'Prescription if needed', 'Follow-up support'],
              popular: true
            },
            {
              id: 'follow_up',
              name: 'Follow-up',
              price: 49,
              description: 'Regular check-in and medication review',
              features: ['Progress review', 'Medication adjustment', 'Ongoing support']
            }
          ].map((plan) => (
            <div
              key={plan.id}
              className={`relative bg-white rounded-lg shadow-md p-6 border-2 transition-all ${
                selectedPlan === plan.id ? 'border-blue-500' : 'border-gray-200 hover:border-gray-300'
              } ${plan.popular ? 'ring-2 ring-blue-500' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{plan.name}</h3>
                <div className="text-3xl font-bold text-blue-600 mb-2">${plan.price}</div>
                <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                
                <ul className="text-left space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-700">
                      <svg className="w-4 h-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
                
                <button
                  onClick={() => handlePayment(plan.id)}
                  disabled={loading}
                  className={`w-full py-3 px-4 rounded-lg font-semibold transition-colors ${
                    loading
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {loading && selectedPlan === plan.id ? 'Processing...' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <svg className="w-5 h-5 text-blue-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="text-blue-700 font-medium">Secure Payment</p>
              <p className="text-blue-600 text-sm">Your payment is processed securely through Stripe. We never store your payment information.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
