import React, { useState, useEffect } from 'react';
import { Upload, FileText, CheckCircle, XCircle, AlertTriangle, Calendar, User, Hash } from 'lucide-react';
import { patientAPI } from '../services/api';

const ReferralUpload = ({ onUploadSuccess, showStatus = true }) => {
  const [formData, setFormData] = useState({
    gpName: '',
    gpProviderNumber: '',
    referralDate: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [referralStatus, setReferralStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

  // Load current referral status
  useEffect(() => {
    if (showStatus) {
      fetchReferralStatus();
    }
  }, [showStatus]);

  const fetchReferralStatus = async () => {
    try {
      setLoading(true);
      const response = await patientAPI.getReferralStatus();
      setReferralStatus(response.data);
    } catch (error) {
      console.error('Failed to fetch referral status:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // GP Name validation
    if (!formData.gpName.trim()) {
      newErrors.gpName = 'GP name is required';
    } else if (formData.gpName.trim().length < 2) {
      newErrors.gpName = 'GP name must be at least 2 characters';
    }

    // Provider Number validation (6 digits + optional letter)
    const providerPattern = /^\d{6}[A-Z]?$/;
    if (!formData.gpProviderNumber.trim()) {
      newErrors.gpProviderNumber = 'Medicare provider number is required';
    } else if (!providerPattern.test(formData.gpProviderNumber.trim().toUpperCase())) {
      newErrors.gpProviderNumber = 'Provider number must be 6 digits optionally followed by a letter (e.g., 123456A)';
    }

    // Referral Date validation
    if (!formData.referralDate) {
      newErrors.referralDate = 'Referral date is required';
    } else {
      const refDate = new Date(formData.referralDate);
      const now = new Date();
      const twelveMonthsAgo = new Date();
      twelveMonthsAgo.setFullYear(twelveMonthsAgo.getFullYear() - 1);

      if (refDate > now) {
        newErrors.referralDate = 'Referral date cannot be in the future';
      } else if (refDate < twelveMonthsAgo) {
        newErrors.referralDate = 'Referral cannot be older than 12 months';
      }
    }

    // File validation
    if (!selectedFile) {
      newErrors.file = 'Referral document is required';
    } else {
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      const maxSize = 5 * 1024 * 1024; // 5MB

      if (!allowedTypes.includes(selectedFile.type)) {
        newErrors.file = 'Only PDF, JPG, JPEG, and PNG files are allowed';
      } else if (selectedFile.size > maxSize) {
        newErrors.file = 'File size must be less than 5MB';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    
    // Clear file error when user selects a file
    if (errors.file) {
      setErrors(prev => ({
        ...prev,
        file: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setUploading(true);

    try {
      const uploadData = new FormData();
      uploadData.append('gpName', formData.gpName.trim());
      uploadData.append('gpProviderNumber', formData.gpProviderNumber.trim().toUpperCase());
      uploadData.append('referralDate', formData.referralDate);
      uploadData.append('referralDocument', selectedFile);

      // Debug logging
      console.log('📤 Uploading referral with data:', {
        gpName: formData.gpName.trim(),
        gpProviderNumber: formData.gpProviderNumber.trim().toUpperCase(),
        referralDate: formData.referralDate,
        fileName: selectedFile?.name,
        fileSize: selectedFile?.size,
        fileType: selectedFile?.type
      });

      const response = await patientAPI.uploadReferral(uploadData);

      console.log('✅ Upload successful:', response);

      // Reset form
      setFormData({
        gpName: '',
        gpProviderNumber: '',
        referralDate: ''
      });
      setSelectedFile(null);
      
      // Refresh status
      await fetchReferralStatus();
      
      // Notify parent component
      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

    } catch (error) {
      console.error('❌ Upload failed:', error);
      console.error('❌ Error response:', error.response?.data);
      console.error('❌ Error status:', error.response?.status);
      
      if (error.response?.data?.error) {
        setErrors({ submit: error.response.data.error });
      } else {
        setErrors({ submit: 'Failed to upload referral. Please try again.' });
      }
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified': return 'text-green-600 bg-green-50 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      case 'expired': return 'text-gray-600 bg-gray-50 border-gray-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'verified': return <CheckCircle className="w-5 h-5" />;
      case 'pending': return <AlertTriangle className="w-5 h-5" />;
      case 'rejected': return <XCircle className="w-5 h-5" />;
      case 'expired': return <XCircle className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-6">
        <FileText className="w-12 h-12 text-blue-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">GP Referral Upload</h2>
        <p className="text-gray-600">
          Upload your GP referral to proceed with booking your ADHD assessment
        </p>
      </div>

      {/* Current Status */}
      {showStatus && referralStatus && (
        <div className="mb-6">
          {referralStatus.hasReferral ? (
            <div className={`p-4 rounded-lg border-2 ${getStatusColor(referralStatus.referral.status)}`}>
              <div className="flex items-center gap-3 mb-2">
                {getStatusIcon(referralStatus.referral.status)}
                <div>
                  <h3 className="font-semibold capitalize">
                    Referral Status: {referralStatus.referral.status}
                  </h3>
                  <p className="text-sm">
                    GP: {referralStatus.referral.gpName} | 
                    Provider: {referralStatus.referral.gpProviderNumber}
                  </p>
                </div>
              </div>
              
              {referralStatus.referral.status === 'pending' && (
                <p className="text-sm">
                  Your referral is being reviewed by our psychiatrist. You'll be notified once verified.
                </p>
              )}
              
              {referralStatus.referral.status === 'verified' && (
                <p className="text-sm">
                  ✅ Your referral has been verified! You can now book your assessment.
                </p>
              )}
              
              {referralStatus.referral.status === 'rejected' && (
                <div>
                  <p className="text-sm mb-1">
                    Your referral was rejected. Please upload a new one.
                  </p>
                  {referralStatus.referral.rejectionReason && (
                    <p className="text-xs italic">
                      Reason: {referralStatus.referral.rejectionReason}
                    </p>
                  )}
                </div>
              )}
              
              {referralStatus.referral.isExpired && (
                <p className="text-sm">
                  Your referral has expired. Please upload a new one.
                </p>
              )}
            </div>
          ) : (
            <div className="p-4 bg-yellow-50 border-2 border-yellow-200 rounded-lg">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
                <p className="text-yellow-800">
                  No referral uploaded. Please upload your GP referral to proceed with booking.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Form */}
      {(!referralStatus?.hasReferral || 
        referralStatus?.referral?.status === 'rejected' || 
        referralStatus?.referral?.isExpired) && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* GP Name */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4" />
              Full Name of Referring GP *
            </label>
            <input
              type="text"
              name="gpName"
              value={formData.gpName}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.gpName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Dr. John Smith"
            />
            {errors.gpName && (
              <p className="mt-1 text-sm text-red-600">{errors.gpName}</p>
            )}
          </div>

          {/* Provider Number */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Hash className="w-4 h-4" />
              GP's Medicare Provider Number *
            </label>
            <input
              type="text"
              name="gpProviderNumber"
              value={formData.gpProviderNumber}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.gpProviderNumber ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="123456A"
              maxLength={7}
            />
            <p className="mt-1 text-xs text-gray-500">
              6 digits optionally followed by a letter (e.g., 123456 or 123456A)
            </p>
            {errors.gpProviderNumber && (
              <p className="mt-1 text-sm text-red-600">{errors.gpProviderNumber}</p>
            )}
          </div>

          {/* Referral Date */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4" />
              Date of Referral *
            </label>
            <input
              type="date"
              name="referralDate"
              value={formData.referralDate}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.referralDate ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.referralDate && (
              <p className="mt-1 text-sm text-red-600">{errors.referralDate}</p>
            )}
          </div>

          {/* File Upload */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
              <Upload className="w-4 h-4" />
              Upload Referral Document *
            </label>
            <div className={`relative border-2 border-dashed rounded-lg p-6 ${
              errors.file ? 'border-red-300' : 'border-gray-300'
            } hover:border-blue-400 transition-colors`}>
              <input
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="text-center">
                {selectedFile ? (
                  <div className="flex items-center justify-center gap-2">
                    <FileText className="w-8 h-8 text-green-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">
                      PDF, JPG, JPEG, PNG (max 5MB)
                    </p>
                  </div>
                )}
              </div>
            </div>
            {errors.file && (
              <p className="mt-1 text-sm text-red-600">{errors.file}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Referral
              </>
            )}
          </button>

          {/* Error Message */}
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}
        </form>
      )}

      {/* Success Message */}
      {referralStatus?.referral?.status === 'verified' && (
        <div className="text-center py-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Referral Verified!
          </h3>
          <p className="text-gray-600">
            Your GP referral has been verified. You can now proceed to book your ADHD assessment.
          </p>
        </div>
      )}
    </div>
  );
};

export default ReferralUpload; 