import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { paymentAPI, handleAPIError } from '../services/api';
import { tokenManager } from '../services/tokenManager';

const Payment = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isAuthenticated = tokenManager.isAuthenticated();
  const user = tokenManager.getUser();

  // If not authenticated, show loading (shouldn't happen due to route protection)
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading payment...</p>
        </div>
      </div>
    );
  }

  const handlePayment = async () => {
    try {
      setLoading(true);
      setError('');
      // Call payment API for $1,399 product
      const paymentResult = await paymentAPI.createCheckoutSession({
        type: 'pre_assessment',
        patientId: user.id || user._id,
        amount: 139900, // $1,399 in cents
        successUrl: `${window.location.origin}/assessment`,
        cancelUrl: `${window.location.origin}/payment/cancel`,
        email: user.email
      });
      window.location.href = paymentResult.url;
    } catch (err) {
      setError(handleAPIError(err, 'Payment initialization failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">Secure Payment</h2>
        <p className="text-gray-600 text-center mb-6">
          Pay <span className="font-semibold text-blue-600">$1,399</span> to unlock your ADHD assessment and booking.
        </p>
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm text-center">
            {error}
          </div>
        )}
        <button
          onClick={handlePayment}
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Processing Payment...' : 'Pay $1,399'}
        </button>
      </div>
    </div>
  );
};

export default Payment;
