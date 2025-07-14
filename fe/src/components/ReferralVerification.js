import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Download,
  User, 
  Calendar,
  Hash,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import { patientAPI } from '../services/api';

const ReferralVerification = () => {
  const [pendingReferrals, setPendingReferrals] = useState([]);
  const [selectedReferral, setSelectedReferral] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [notes, setNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    fetchPendingReferrals();
  }, []);

  const fetchPendingReferrals = async () => {
    try {
      setLoading(true);
      const response = await patientAPI.getPendingReferrals();
      setPendingReferrals(response.referrals);
    } catch (error) {
      console.error('Failed to fetch pending referrals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewReferral = (referral) => {
    setSelectedReferral(referral);
    setNotes('');
    setRejectionReason('');
  };

  const handleDownloadDocument = async (referralId) => {
    try {
              const response = await patientAPI.get(`/referrals/document/${referralId}`, {
        responseType: 'blob'
      });
      
      // Create blob link to download file
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from response headers or use default
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'referral-document.pdf';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download document:', error);
      alert('Failed to download document. Please try again.');
    }
  };

  const handleVerifyReferral = async () => {
    if (!selectedReferral) return;

    try {
      setVerifying(true);
      await patientAPI.verifyReferral(selectedReferral.id, notes.trim());
      
      // Refresh the list and close modal
      await fetchPendingReferrals();
      setSelectedReferral(null);
      setNotes('');
      
      alert('Referral verified successfully!');
    } catch (error) {
      console.error('Failed to verify referral:', error);
      alert('Failed to verify referral. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleRejectReferral = async () => {
    if (!selectedReferral || !rejectionReason.trim()) return;

    try {
      setVerifying(true);
      await patientAPI.rejectReferral(selectedReferral.id, rejectionReason.trim(), notes.trim());
      
      // Refresh the list and close modals
      await fetchPendingReferrals();
      setSelectedReferral(null);
      setNotes('');
      setRejectionReason('');
      setShowRejectModal(false);
      
      alert('Referral rejected successfully!');
    } catch (error) {
      console.error('Failed to reject referral:', error);
      alert('Failed to reject referral. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-lg font-bold text-gray-900 mb-2">
          Referral Verification Dashboard
        </h1>
        <p className="text-gray-600 text-sm">
          Review and verify GP referrals from patients
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-6 h-6 text-yellow-600" />
            <div>
              <p className="text-sm font-bold text-yellow-900">{pendingReferrals.length}</p>
              <p className="text-sm text-yellow-700">Pending Review</p>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6 text-blue-600" />
            <div>
              <p className="text-sm font-bold text-blue-900">
                {pendingReferrals.filter(r => r.documentFileType === 'pdf').length}
              </p>
              <p className="text-sm text-blue-700">PDF Documents</p>
            </div>
          </div>
        </div>
        
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <p className="text-sm font-bold text-green-900">Ready</p>
              <p className="text-sm text-green-700">For Review</p>
            </div>
          </div>
        </div>
      </div>

      {/* Referrals List */}
      {pendingReferrals.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            All Caught Up!
          </h3>
          <p className="text-gray-600">
            No pending referrals to review at this time.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-sm font-semibold text-gray-900">
              Pending Referrals ({pendingReferrals.length})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {pendingReferrals.map((referral) => (
              <div key={referral.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex-1">
                        <h3 className="text-md font-semibold text-gray-900">
                          {referral.patient.name}
                        </h3>
                        <p className="text-sm text-gray-600">{referral.patient.email}</p>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Uploaded</p>
                        <p className="text-sm font-medium text-gray-900">
                          {formatDate(referral.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">Referring GP</p>
                          <p className="text-sm font-medium text-gray-900">{referral.gpName}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">Provider Number</p>
                          <p className="text-sm font-medium text-gray-900">{referral.gpProviderNumber}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-xs text-gray-500">Referral Date</p>
                          <p className="text-sm font-medium text-gray-900">
                            {formatDate(referral.referralDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Document</p>
                        <p className="text-sm font-medium text-gray-900">
                          {referral.documentFileName} 
                          <span className="text-gray-500 ml-2">
                            ({formatFileSize(referral.documentFileSize)})
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-6 flex flex-col gap-2">
                    <button
                      onClick={() => handleViewReferral(referral)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Review
                    </button>
                    
                    <button
                      onClick={() => handleDownloadDocument(referral.id)}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedReferral && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Review Referral - {selectedReferral.patient.name}
                </h2>
                <button
                  onClick={() => setSelectedReferral(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              
              {/* Patient Details */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Patient Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Name</p>
                    <p className="font-medium">{selectedReferral.patient.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{selectedReferral.patient.email}</p>
                  </div>
                </div>
              </div>
              
              {/* Referral Details */}
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Referral Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Referring GP</p>
                    <p className="font-medium">{selectedReferral.gpName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Provider Number</p>
                    <p className="font-medium">{selectedReferral.gpProviderNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Referral Date</p>
                    <p className="font-medium">{formatDate(selectedReferral.referralDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Expires</p>
                    <p className="font-medium">{formatDate(selectedReferral.expiryDate)}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-500">Document</p>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{selectedReferral.documentFileName}</p>
                      <button
                        onClick={() => handleDownloadDocument(selectedReferral.id)}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Verification Notes */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Notes (Optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add any notes about this referral verification..."
                />
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleVerifyReferral}
                  disabled={verifying}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {verifying ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Verify Referral
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => setShowRejectModal(true)}
                  disabled={verifying}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Referral
                </button>
                
                <button
                  onClick={() => setSelectedReferral(null)}
                  disabled={verifying}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-500" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Reject Referral
                </h3>
              </div>
              
              <p className="text-gray-600 mb-4">
                Please provide a reason for rejecting this referral. The patient will be notified.
              </p>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason *
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="e.g., Document unclear, Invalid GP details, Expired referral..."
                  required
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleRejectReferral}
                  disabled={verifying || !rejectionReason.trim()}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {verifying ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Confirm Rejection
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectionReason('');
                  }}
                  disabled={verifying}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReferralVerification; 