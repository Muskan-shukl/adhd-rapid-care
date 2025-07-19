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
  const [receiptData, setReceiptData] = useState(null);
  const [downloadStarted, setDownloadStarted] = useState(false);

  // Simple auto-download receipt function - COMMENTED OUT FOR DIAGNOSIS WORK
  /*
  const autoDownloadReceipt = (receipt) => {
    console.log('🔍 Auto-download called with receipt:', receipt);
    
    if (!receipt || !receipt.downloadUrl || downloadStarted) {
      console.log('❌ Cannot download:', { 
        hasReceipt: !!receipt, 
        hasUrl: !!receipt?.downloadUrl, 
        alreadyStarted: downloadStarted 
      });
      return;
    }

    try {
      console.log('🔽 Starting auto-download for:', receipt.receiptNumber);
      console.log('🔗 Download URL:', receipt.downloadUrl);
      
      setDownloadStarted(true);
      
      // Simple and reliable method - create hidden link and click
      const link = document.createElement('a');
      link.href = receipt.downloadUrl;
      link.download = `Receipt_${receipt.receiptNumber}.pdf`;
      link.style.display = 'none';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      console.log('✅ Auto-download triggered');
      
    } catch (error) {
      console.error('❌ Auto-download failed:', error);
      setDownloadStarted(false);
    }
  };
  */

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

        const response = await authAPI.getPaymentSuccessData(sessionId);

        console.log('✅ Payment success data received:', response);

        tokenManager.setTokens(response.access_token);
        tokenManager.setUser(response.user);

        setUserData(response.user);
        setPaymentData(response.payment);
        setReceiptData(response.receipt);

        console.log('✅ User auto-logged in successfully');

        // Immediate auto-download attempt - COMMENTED OUT FOR DIAGNOSIS WORK
        /*
        if (response.receipt && response.receipt.downloadUrl) {
          console.log('🔄 Receipt received, attempting immediate download...');
          setTimeout(() => {
            autoDownloadReceipt(response.receipt);
          }, 500);
        }
        */
      } catch (error) {
        console.error('❌ Payment success processing failed:', error);
        setError(error.response?.data?.error || 'Failed to process payment success');
      } finally {
        setLoading(false);
      }
    };

    processPaymentSuccess();
  }, [searchParams]);

  // Auto-download when receipt data becomes available - COMMENTED OUT FOR DIAGNOSIS WORK
  /*
  useEffect(() => {
    if (receiptData && !downloadStarted && !loading) {
      console.log('🔄 Receipt data available, starting auto-download...');
      // Small delay to ensure page is fully loaded
      setTimeout(() => {
        autoDownloadReceipt(receiptData);
      }, 1000);
    }
  }, [receiptData, downloadStarted, loading]);
  */

  // Retry mechanism for receipt data (in case webhook is still processing)
  useEffect(() => {
    if (!receiptData && !loading && userData) {
      console.log('🔄 No receipt data initially, setting up retry mechanism...');
      
      let retryCount = 0;
      const maxRetries = 5;
      const retryInterval = 2000; // 2 seconds
      
      const retryFetch = async () => {
        try {
          retryCount++;
          console.log(`🔄 Retry attempt ${retryCount}/${maxRetries} for receipt data...`);
          
          const sessionId = searchParams.get('session_id');
          const response = await authAPI.getPaymentSuccessData(sessionId);
          
          if (response.receipt) {
            console.log('✅ Receipt found on retry:', response.receipt.receiptNumber);
            setReceiptData(response.receipt);
            return; // Stop retrying
          }
          
          if (retryCount < maxRetries) {
            setTimeout(retryFetch, retryInterval);
          } else {
            console.log('❌ Max retries reached, no receipt found');
          }
        } catch (error) {
          console.error('❌ Retry fetch error:', error);
          if (retryCount < maxRetries) {
            setTimeout(retryFetch, retryInterval);
          }
        }
      };
      
      // Start retrying after 3 seconds
      const timeoutId = setTimeout(retryFetch, 3000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [receiptData, loading, userData, searchParams]);

  const handleStartAssessment = () => {
    navigate('/assessment');
  };

  const handleGoToDashboard = () => {
    navigate('/dashboard');
  };
  
  const handleNext = () => {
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-6 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="text-center mb-6">
          <div className="text-green-500 text-6xl mb-3">✅</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Payment Successful!</h1>
          <p className="text-gray-600">Welcome to ADHD Rapid Care, {userData?.name}!</p>
          {downloadStarted && receiptData && (
            <div className="mt-4 inline-flex items-center bg-green-100 text-green-800 px-6 py-3 rounded-lg text-sm font-medium shadow-sm border border-green-200">
              <svg className="w-5 h-5 mr-3 animate-bounce" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"></path>
              </svg>
              Receipt PDF Download Started - Check your downloads folder
            </div>
          )}
          
          {/* {receiptData && receiptData.downloadUrl && !downloadStarted && (
            <div className="mt-4">
              <button
                onClick={() => autoDownloadReceipt(receiptData)}
                className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd"></path>
                </svg>
                Download Receipt PDF
              </button>
            </div>
          )} */}
        </div>

        {/* Payment Details Card */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-5">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Payment Details</h2>
          <div className="space-y-2 text-sm">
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
        <div className="bg-white rounded-lg shadow-lg p-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Next Steps</h2>
          <p className="text-gray-600 text-sm mb-4">
            You can save and resume your diagnosis anytime. Click Next to continue:
          </p>

          {/* <div className="flex flex-col md:flex-row gap-4">
            <button
              onClick={handleStartAssessment}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <span className="mr-2">📋</span>
              Start Assessment Now
            </button>

            <button
              onClick={handleGoToDashboard}
              className="flex-1 bg-gray-200 text-gray-800 py-3 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors flex items-center justify-center"
            >
              <span className="mr-2">⏳</span>
              Continue Later
            </button>
          </div> */}
          <div className="flex flex-col md:flex-row gap-4">
            <button
              onClick={handleNext}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <span className="mr-2">🩺</span>
              Next
            </button>
          </div>
          {/* <div className="mt-4 text-gray-700 text-sm text-center">
            You can always return to your dashboard and resume your diagnosis from where you left off. Just click "Start Diagnosis" on your dashboard.
          </div> */}
        </div>

        {/* Welcome Message */}
        <div className="mt-4 text-center text-gray-600 text-sm">
          <p>Your account has been created with the email: <strong>{userData?.email}</strong></p>
          <p className="mt-1">Default password: <strong>adhd2025</strong> (you can change this later)</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
