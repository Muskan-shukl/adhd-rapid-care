import React, { useState, useEffect } from 'react';
import { X, CheckCircle } from 'lucide-react';

const ConsultationCompletionForm = ({ session, open, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    consultationDuration: '',
    serviceProvided: false,
    referralConfirmed: false,
    consultationCompleted: false,
    clinicalNotes: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const durationOptions = [
    { value: '0', label: '0 minutes' },
    { value: '25', label: '25 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '35', label: '35 minutes' },
    { value: '40', label: '40 minutes' },
    { value: '45', label: '45 minutes' },
    { value: '50', label: '50 minutes' },
    { value: '55', label: '55 minutes' },
    { value: '60', label: '60+ minutes' }
  ];

  useEffect(() => {
    if (open && session) {
      // Reset form when modal opens
      setFormData({
        consultationDuration: '',
        serviceProvided: false,
        referralConfirmed: false,
        consultationCompleted: false,
        clinicalNotes: ''
      });
      setErrors({});
    }
  }, [open, session]);

  const validateForm = () => {
    const newErrors = {};

    // Duration validation
    if (!formData.consultationDuration) {
      newErrors.consultationDuration = 'Please select a consultation duration';
    } else if (parseInt(formData.consultationDuration) < 20) {
      newErrors.consultationDuration = 'Consultation duration must be at least 20 minutes to submit';
    }

    // Checkbox validations
    if (!formData.serviceProvided) {
      newErrors.serviceProvided = 'This verification is required';
    }
    if (!formData.referralConfirmed) {
      newErrors.referralConfirmed = 'This verification is required';
    }
    if (!formData.consultationCompleted) {
      newErrors.consultationCompleted = 'This verification is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts correcting
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        sessionId: session.id,
        ...formData,
        actualServiceDate: new Date().toISOString().split('T')[0] // Real service date, not payment date
      });
    } catch (error) {
      console.error('Failed to submit consultation completion:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (date, time) => {
    if (!date || !time) return '';
    const dateObj = new Date(`${date}T${time}`);
    return dateObj.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    }) + ' • ' + dateObj.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit' 
    });
  };

  if (!open || !session) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Consultation Completion Form
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Complete this form to finalize the session and trigger Medicare receipt generation.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Patient Information */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-800 mb-2">{session.patient?.name || 'Unknown Patient'}</h3>
              <p className="text-sm text-gray-600">
                {formatDateTime(session.date, session.startTime)}
              </p>
              
              {/* Status Indicators */}
              <div className="flex items-center gap-4 mt-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">Pending Completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-gray-600">Zoom Ending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">Post Zoom Meeting</span>
                </div>
              </div>
            </div>

            {/* Consultation Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Consultation Duration *
              </label>
              <select
                value={formData.consultationDuration}
                onChange={(e) => handleInputChange('consultationDuration', e.target.value)}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.consultationDuration ? 'border-red-300' : 'border-gray-300'
                }`}
              >
                <option value="">Select duration</option>
                {durationOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {errors.consultationDuration && (
                <p className="text-red-600 text-sm mt-1">{errors.consultationDuration}</p>
              )}
            </div>

            {/* Verification Checkboxes */}
            <div className="space-y-4">
              <div>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.serviceProvided}
                    onChange={(e) => handleInputChange('serviceProvided', e.target.checked)}
                    className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Service provided under an Allied GP referral
                    </span>
                    {errors.serviceProvided && (
                      <p className="text-red-600 text-xs mt-1">{errors.serviceProvided}</p>
                    )}
                  </div>
                </label>
              </div>

              <div>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.referralConfirmed}
                    onChange={(e) => handleInputChange('referralConfirmed', e.target.checked)}
                    className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Referral details confirmed verbally with patient during video call
                    </span>
                    {errors.referralConfirmed && (
                      <p className="text-red-600 text-xs mt-1">{errors.referralConfirmed}</p>
                    )}
                  </div>
                </label>
              </div>

              <div>
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={formData.consultationCompleted}
                    onChange={(e) => handleInputChange('consultationCompleted', e.target.checked)}
                    className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Telehealth consultation completed
                    </span>
                    {errors.consultationCompleted && (
                      <p className="text-red-600 text-xs mt-1">{errors.consultationCompleted}</p>
                    )}
                  </div>
                </label>
              </div>
            </div>

            {/* Clinical Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Clinical Notes (Optional)
              </label>
              <textarea
                value={formData.clinicalNotes}
                onChange={(e) => handleInputChange('clinicalNotes', e.target.value)}
                placeholder="Enter any notes or comments about this session..."
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Processing...' : 'Complete Session & Generate Receipt'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsultationCompletionForm; 