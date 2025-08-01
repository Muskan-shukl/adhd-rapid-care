import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { paymentAPI, nurseAPI } from '../services/api';
import { toast } from 'react-toastify';
import { paymentUtils } from '../utils/paymentUtils';

const ReschedulePaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [session, setSession] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get session IDs from URL params
        const params = new URLSearchParams(location.search);
        const stripeSessionId = params.get('session_id');
        const nurseSessionId = params.get('nurse_session_id');

        if (!stripeSessionId || !nurseSessionId) {
          toast.error('Missing required session information');
          navigate('/dashboard');
          return;
        }

        // Get payment data using Stripe session ID
        const paymentResponse = await paymentAPI.getPaymentBySessionId(stripeSessionId);
        setPaymentData(paymentResponse);

        // Get nurse session details using nurse session ID
        const sessionResponse = await nurseAPI.getNurseSession(nurseSessionId);
        if (sessionResponse && sessionResponse.session) {
          setSession(sessionResponse.session);
          // Set payment completed flag to allow access to nurse list/details
          paymentUtils.setPaymentCompleted();
        } else {
          throw new Error('Invalid session data received');
        }

      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error(error.response?.data?.error || 'Failed to fetch session data');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, location]);

  const handleContinue = () => {
    // Clear payment status since we're done with rescheduling
    paymentUtils.clearPaymentStatus();
    navigate('/nurses/list');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          Reschedule Payment Successful!
        </h2>

        <p className="text-gray-600 mb-8">
          Your payment has been processed successfully. You can now select a new time slot for your session.
        </p>

        {session && (
          <div className="mb-8 text-left">
            <h3 className="text-lg font-semibold mb-4">Current Session Details:</h3>
            <div className="space-y-2">
              <p className="text-gray-600">
                <span className="font-medium">Date:</span> {formatDate(session.date)}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Current Time:</span> {session.startTime} - {session.endTime}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Nurse:</span> {session.doctor?.name}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <button
            onClick={handleContinue}
            className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Continue to Select New Time
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full text-gray-600 py-3 px-4 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReschedulePaymentSuccess;
