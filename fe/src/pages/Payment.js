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
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="mt-12 sm:mt-16 max-w-2xl mx-auto bg-white border border-blue-200 rounded-2xl p-6 sm:p-8 text-left">
        <div className="text-center">
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">
            Comprehensive ADHD Assessment
          </h3>
          <p className="text-4xl sm:text-5xl font-semibold mt-3 sm:mt-4 text-blue-600">
            $1,399
          </p>
          <p className="mt-2 text-xs sm:text-sm text-gray-500">
            Complete process from start to finish in 14 days
          </p>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
            OR AfterPay 4 payments of <span className="text-blue-600 font-bold">$350</span>
          </p>
        </div>

        <ul className="mt-6 sm:mt-8 space-y-3 sm:space-y-4 text-xs sm:text-sm text-gray-900">
          {[
            ["Comprehensive Assessment", "Validated diagnostic tools and questionnaires"],
            ["Psychiatric Consultation", "One-on-one session with qualified psychiatrist"],
            ["Confirmed Diagnosis", "Detailed diagnostic report"],
            ["Medication Consultation", "Treatment recommendations if needed"],
            ["14-Day Turnaround", "Complete process from start to finish"],
          ].map(([title, desc], i) => (
            <li className="flex items-start" key={i}>
              <svg
                className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                <path d="m9 11 3 3L22 4"></path>
              </svg>
              <span>
                <span className="text-gray-900 font-medium">{title}</span> – {desc}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 sm:mt-8 flex items-start text-xs sm:text-sm text-gray-500">
          <svg
            className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2 sm:mr-3 mt-0.5 flex-shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10"></circle>
            <path d="m15 9-6 6"></path>
            <path d="m9 9 6 6"></path>
          </svg>
          <p>
            Please note: Our services are privately billed and not eligible for Medicare rebates or private health insurance claims.
          </p>
        </div>

        {error && (
          <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <div className="mt-6 sm:mt-8">
          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 sm:px-6 py-3 sm:py-4 rounded-lg shadow-md transition duration-200 text-sm sm:text-base"
            onClick={handlePayment}
            disabled={loading}
          >
            {loading ? 'Processing Payment...' : 'Book Assessment Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Payment;
