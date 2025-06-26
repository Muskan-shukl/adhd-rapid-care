import React, { useState, useEffect } from "react";
import Layout from "./Layout";
import { prescriptionAPI } from "../../services/api";
import { tokenManager } from "../../services/tokenManager";

const Prescriptions = () => {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    active: 0,
    refillsNeeded: 0,
    total: 0
  });

  // Get current user ID
  const currentUser = tokenManager.getUser();
  const patientId = currentUser?._id || currentUser?.id;

  useEffect(() => {
    if (patientId) {
      fetchPrescriptions();
    }
  }, [patientId, selectedFilter]);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      setError(null);

      const filters = {};
      if (selectedFilter !== "all") {
        filters.status = selectedFilter;
      }

      console.log('Fetching prescriptions for patient:', patientId);
      const response = await prescriptionAPI.getPatientPrescriptions(patientId, filters);
      console.log('Prescriptions response:', response);

      if (response.success) {
        setPrescriptions(response.data || []);
        
        // Calculate stats
        const activeCount = response.data?.filter(p => p.status === "active").length || 0;
        const refillsNeededCount = response.data?.filter(p => p.status === "active" && p.refillsAllowed <= 1).length || 0;
        
        setStats({
          active: activeCount,
          refillsNeeded: refillsNeededCount,
          total: response.data?.length || 0
        });
      } else {
        setError(response.message || 'Failed to fetch prescriptions');
      }
    } catch (err) {
      console.error('Error fetching prescriptions:', err);
      setError(err.response?.data?.message || err.message || 'Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestRefill = async (prescriptionId) => {
    try {
      console.log('Requesting refill for prescription:', prescriptionId);
      const response = await prescriptionAPI.requestRefill(prescriptionId);
      
      if (response.success) {
        // Refresh prescriptions to get updated data
        fetchPrescriptions();
        alert('Refill request submitted successfully!');
      } else {
        alert(response.message || 'Failed to request refill');
      }
    } catch (err) {
      console.error('Error requesting refill:', err);
      alert(err.response?.data?.message || err.message || 'Failed to request refill');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "discontinued":
        return "bg-red-100 text-red-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading prescriptions...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Prescriptions</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={fetchPrescriptions}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Page Title */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Prescriptions
        </h1>
        <p className="text-gray-600 mt-2">
          View and manage your medication prescriptions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg
                className="w-6 h-6 text-yellow-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Refills Needed
              </p>
              <p className="text-2xl font-bold text-gray-900">{stats.refillsNeeded}</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "all"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              All ({stats.total})
            </button>
            <button
              onClick={() => setSelectedFilter("active")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "active"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Active ({stats.active})
            </button>
            <button
              onClick={() => setSelectedFilter("discontinued")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "discontinued"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Discontinued (
              {prescriptions.filter((p) => p.status === "discontinued").length})
            </button>
          </nav>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-4">
        {prescriptions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No prescriptions found
            </h3>
            <p className="text-gray-500">
              You don't have any {selectedFilter} prescriptions.
            </p>
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <div
              key={prescription._id || prescription.id}
              className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {prescription.medicationName}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        prescription.status
                      )}`}
                    >
                      {prescription.status.charAt(0).toUpperCase() +
                        prescription.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <p>
                        <strong>Dosage:</strong> {prescription.dosage}
                      </p>
                      <p>
                        <strong>Frequency:</strong> {prescription.frequency}
                      </p>
                      <p>
                        <strong>Route:</strong> {prescription.route || 'N/A'}
                      </p>
                      <p>
                        <strong>Duration:</strong> {prescription.durationDays} days
                      </p>
                    </div>
                    <div>
                      <p>
                        <strong>Refills allowed:</strong> {prescription.refillsAllowed || 0}
                      </p>
                      <p>
                        <strong>Start date:</strong> {formatDate(prescription.startDate)}
                      </p>
                      <p>
                        <strong>Issued:</strong> {formatDate(prescription.issuedAt)}
                      </p>
                      {prescription.eScriptId && (
                        <p>
                          <strong>eScript ID:</strong> {prescription.eScriptId}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2 ml-4">
                  {prescription.status === "active" && (
                    <>
                      <button 
                        onClick={() => handleRequestRefill(prescription._id || prescription.id)}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                      >
                        Request Refill
                      </button>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                        View Details
                      </button>
                    </>
                  )}
                  {prescription.status === "discontinued" && (
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                      View History
                    </button>
                  )}
                </div>
              </div>

              {/* Instructions and Side Effects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Special Instructions
                  </h4>
                  <p className="text-gray-600">{prescription.specialInstructions || 'No special instructions provided.'}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Prescription Details
                  </h4>
                  <p className="text-gray-600">
                    {prescription.prescriptionFileUrl ? (
                      <a 
                        href={prescription.prescriptionFileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline"
                      >
                        View Prescription PDF
                      </a>
                    ) : (
                      'No prescription file available.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
};

export default Prescriptions;
