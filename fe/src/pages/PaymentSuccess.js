import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI, handleAuthSuccess } from '../services/api';
import { tokenManager } from '../services/tokenManager';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentData, setPaymentData] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    
    if (!sessionId) {
      setError('No session ID found in URL');
      setLoading(false);
      return;
    }

    const processPaymentSuccess = async () => {
      try {
        console.log('🔄 Processing payment success for session:', sessionId);
        
        // Get user and payment data from backend
        const response = await authAPI.getPaymentSuccessData(sessionId);
        
        console.log('✅ Payment success data received:', response);
        
        // Save tokens and user in localStorage (auto-login)
        tokenManager.setTokens(response.access_token);
        tokenManager.setUser(response.user);
        
        // Save user data
        setUserData(response.user);
        setPaymentData(response.payment);
        
        console.log('✅ User auto-logged in successfully');
        
      } catch (error) {
        console.error('❌ Payment success processing failed:', error);
        setError(error.response?.data?.error || 'Failed to process payment success');
      } finally {
        setLoading(false);
      }
    };

    processPaymentSuccess();
  }, [searchParams]);

  const handleStartAssessment = () => {
    navigate('/assessment');
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };

  const formatAmount = (amountCents, currency = 'AUD') => {
    if (!amountCents) return 'N/A';
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: currency.toUpperCase()
    }).format(amountCents / 100);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-AU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Processing your payment...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6 text-center">
          <div className="text-red-500 text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Payment Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="text-green-500 text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-600">Welcome to ADHD Rapid Care, {userData?.name}!</p>
        </div>

        {/* Payment Details Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Payment Details</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-semibold">{formatAmount(paymentData?.amountCents, paymentData?.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-semibold">{formatDate(paymentData?.completedAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Email:</span>
              <span className="font-semibold">{userData?.email}</span>
            </div>
            {paymentData?.invoiceUrl && (
              <div className="flex justify-between">
                <span className="text-gray-600">Invoice:</span>
                <a
                  href={paymentData.invoiceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 underline"
                >
                  View Invoice
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Next Steps</h2>
          <p className="text-gray-600 mb-6">
            You're now logged in and ready to start your ADHD assessment journey. 
            Complete your assessment to get personalized treatment recommendations.
          </p>
          
          <div className="space-y-4">
            <button
              onClick={handleStartAssessment}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <span className="mr-2">📋</span>
              Start Your Assessment
            </button>
            
            <button
              onClick={handleGoToDashboard}
              className="w-full bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>

        {/* Welcome Message */}
        <div className="mt-6 text-center text-gray-600">
          <p className="text-sm">
            Your account has been created with the email: <strong>{userData?.email}</strong>
          </p>
          <p className="text-sm mt-1">
            Default password: <strong>adhd2025</strong> (you can change this later)
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess; 