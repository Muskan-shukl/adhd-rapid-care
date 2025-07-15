import React, { useState, useEffect } from 'react';
import { receiptAPI } from '../../services/api';
import { FaDownload, FaFileInvoiceDollar, FaCalendarAlt, FaDollarSign } from 'react-icons/fa';

const OfficialReceipts = () => {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchOfficialReceipts();
  }, []);

  const fetchOfficialReceipts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await receiptAPI.getPatientOfficialReceipts();
      
      if (response.success) {
        setReceipts(response.receipts || []);
      } else {
        setError('Failed to load official receipts');
      }
    } catch (err) {
      console.error('Error fetching official receipts:', err);
      setError('Failed to load official receipts');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (receipt) => {
    try {
      await receiptAPI.downloadOfficialReceiptPDF(receipt.id, receipt.pdfFilename);
    } catch (err) {
      console.error('Error downloading receipt:', err);
      alert('Failed to download receipt. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'AUD') => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          {[...Array(3)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={fetchOfficialReceipts}
            className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">Official Service Receipts</h1>
        <p className="text-gray-600">
          Download your official receipts for Medicare and insurance claims
        </p>
      </div>

      {receipts.length === 0 ? (
        <div className="text-center py-12">
          <FaFileInvoiceDollar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No Official Receipts</h3>
          <p className="text-gray-500">
            Official receipts will appear here after your consultation is completed
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {receipts.map((receipt) => (
            <div key={receipt.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              {/* Receipt Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    Receipt #{receipt.receiptNumber}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{receipt.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    receipt.status === 'sent' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {receipt.status === 'sent' ? 'Available' : 'Processing'}
                  </span>
                </div>
              </div>

              {/* Receipt Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-blue-500" />
                  <div>
                    <p className="text-sm text-gray-500">Service Date</p>
                    <p className="font-medium">{formatDate(receipt.serviceDate)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <FaDollarSign className="text-green-500" />
                  <div>
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="font-medium">{formatCurrency(receipt.amount, receipt.currency)}</p>
                  </div>
                </div>
                
                {receipt.rebateAmount && (
                  <div className="flex items-center gap-3">
                    <FaDollarSign className="text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Medicare Rebate</p>
                      <p className="font-medium">{formatCurrency(receipt.rebateAmount, receipt.currency)}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Services */}
              {receipt.services && receipt.services.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">Services Provided:</h4>
                  <div className="space-y-2">
                    {receipt.services.map((service, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">{service.name}</span>
                        <div className="flex items-center gap-4">
                          <span className="font-medium">{formatCurrency(service.fee, receipt.currency)}</span>
                          {service.medicareClaimable && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                              Medicare Claimable
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Download Section */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      Issue Date: {formatDate(receipt.issueDate)}
                    </p>
                    {receipt.itemNumber && (
                      <p className="text-sm text-gray-600">
                        Medicare Item: {receipt.itemNumber}
                      </p>
                    )}
                  </div>
                  
                  {receipt.canDownload ? (
                    <button
                      onClick={() => handleDownload(receipt)}
                      className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <FaDownload className="w-4 h-4" />
                      Download PDF
                    </button>
                  ) : (
                    <button
                      disabled
                      className="flex items-center gap-2 bg-gray-300 text-gray-500 px-4 py-2 rounded-lg cursor-not-allowed"
                    >
                      <FaDownload className="w-4 h-4" />
                      Not Available
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Information Box */}
      {receipts.length > 0 && (
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-800 mb-2">Important Information</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• These receipts are valid for Medicare and private insurance claims</li>
            <li>• Keep receipts for your records and tax purposes</li>
            <li>• Medicare rebates can be claimed directly through Medicare Online or at service centers</li>
            <li>• Contact support if you need assistance with insurance claims</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default OfficialReceipts; 