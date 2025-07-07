import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';
import { FaEnvelope } from 'react-icons/fa';

const dotColors = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-yellow-500',
  'bg-indigo-500',
  'bg-gray-500',
];

// Patient Profile Modal Component
const PatientProfileModal = ({ isOpen, onClose, patient }) => {
  if (!isOpen || !patient) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Patient Profile</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 flex-1 overflow-y-auto">
          {/* Patient Basic Info */}
          <div className="flex items-center gap-4 mb-6">
            <img 
              src={patient.image} 
              alt={patient.name} 
              className="w-16 h-16 rounded-full object-cover"
            />
            <div>
              <h4 className="text-xl font-semibold text-gray-900">{patient.name}</h4>
              <p className="text-gray-600 text-xs">Patient ID: #{patient.id}</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                patient.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {patient.status}
              </span>
            </div>
          </div>

          {/* Tables for Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Contact Information Table */}
            <div>
              <h5 className="text-lg font-semibold text-gray-900 mb-3">Contact Information</h5>
              <table className="min-w-full text-sm">
                <tbody>
                  <tr>
                    <td className="font-semibold pr-2 py-1 text-gray-600">Email</td>
                    <td className="py-1 text-gray-900">
                      <span className="bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded-full inline-block">
                        {patient.email}
                      </span>
                    </td>
                  </tr>
                  {patient.rawEmail && patient.userEmail && patient.rawEmail !== patient.userEmail && (
                    <tr>
                      <td className="font-semibold pr-2 py-1 text-gray-600">Alt Email</td>
                      <td className="py-1 text-gray-900">{patient.rawEmail}</td>
                    </tr>
                  )}
                  {patient.address && (
                    <tr>
                      <td className="font-semibold pr-2 py-1 text-gray-600">Address</td>
                      <td className="py-1 text-gray-900">{patient.address}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {/* Personal Information Table */}
            <div>
              <h5 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h5>
              <table className="min-w-full text-sm">
                <tbody>
                  {patient.dateOfBirth && (
                    <tr>
                      <td className="font-semibold pr-2 py-1 text-gray-600">Date of Birth</td>
                      <td className="py-1 text-gray-900">{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
                    </tr>
                  )}
                  {patient.gender && (
                    <tr>
                      <td className="font-semibold pr-2 py-1 text-gray-600">Gender</td>
                      <td className="py-1 text-gray-900">{patient.gender}</td>
                    </tr>
                  )}
                  <tr>
                    <td className="font-semibold pr-2 py-1 text-gray-600">Assessment Status</td>
                    <td className="py-1 text-gray-900">{patient.assessment}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Session Information Table */}
          <div className="mb-6">
            <h5 className="text-lg font-semibold text-gray-900 mb-3">Session Information</h5>
            <table className="min-w-full text-sm bg-gray-50 rounded-lg">
              <tbody>
                <tr>
                  <td className="font-semibold pr-2 py-1 text-gray-600">Last Session</td>
                  <td className="py-1 text-gray-900">{patient.lastSession}</td>
                  <td className="font-semibold pr-2 py-1 text-gray-600 text-right">Total Sessions</td>
                  <td className="py-1 text-gray-900">{typeof patient.totalSessions !== 'undefined' ? patient.totalSessions : '-'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const Patients = () => {
  // State for patients data
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for pagination
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalPatients: 0,
    hasNextPage: false,
    hasPrevPage: false,
    limit: 9
  });
  
  // State for filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  
  // State for patient profile modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // Get current doctor ID from token manager
  const currentUser = tokenManager.getUser();
  const doctorId = currentUser?._id || currentUser?.id;

  // Fetch patients data
  const fetchPatients = async () => {
    if (!doctorId) {
      setError('Doctor ID not found');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const filters = {
        search: searchText,
        status: statusFilter,
        sortBy,
        sortOrder,
        page: pagination.currentPage,
        limit: pagination.limit
      };

      console.log('Fetching patients for doctor:', doctorId);
      console.log('Filters:', filters);
      
      const response = await doctorAPI.getPatientsForDoctor(doctorId, filters);
      console.log('Patients API response:', response);
      
      if (response.success) {
        // Transform the API data to match the frontend expected format
        const transformedPatients = response.data.map((patient, index) => ({
          id: patient._id || patient.user?._id,
          name: patient.user?.name || patient.name || 'Unknown Patient',
          email: patient.user?.email || patient.email || 'No email',
          userEmail: patient.user?.email,
          rawEmail: patient.email,
          lastSession: patient.lastSessionDate ? new Date(patient.lastSessionDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }) : 'No sessions',
          assessment: patient.assessmentStatus || 'Not Started',
          status: patient.status || 'Active',
          image: patient.user?.profileImage || patient.profileImage || `https://i.pravatar.cc/150?img=${index + 10}`,
          // Additional data from API
          phone: patient.phone || 'No phone',
          dateOfBirth: patient.dateOfBirth,
          gender: patient.gender,
          address: patient.address,
          totalSessions: patient.totalSessions
        }));

        setPatients(transformedPatients);
        
        // Update pagination state from API response
        if (response.pagination) {
          const currentPage = response.pagination.page || pagination.currentPage;
          const totalPages = response.pagination.totalPages || 1;
          const totalPatients = response.pagination.total || 0;
          
          console.log('Pagination response:', response.pagination);
          console.log('Calculated pagination state:', {
            currentPage,
            totalPages,
            totalPatients,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1
          });
          
          setPagination(prev => ({
            ...prev,
            currentPage,
            totalPages,
            totalPatients,
            hasNextPage: currentPage < totalPages,
            hasPrevPage: currentPage > 1
          }));
        }
      } else {
        setError(response.message || 'Failed to fetch patients');
      }
    } catch (err) {
      console.error('Error fetching patients:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  // Fetch patients when component mounts or filters change
  useEffect(() => {
    fetchPatients();
  }, [doctorId, pagination.currentPage, searchText, statusFilter, sortBy, sortOrder]);

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      // Reset to first page when searching
      setPagination(prev => ({ ...prev, currentPage: 1 }));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchText]);

  // Handle status filter change
  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  // Handle sort change
  const handleSortChange = (e) => {
    const value = e.target.value;
    if (value === 'name') {
      setSortBy('name');
      setSortOrder('asc');
    } else if (value === 'lastSession') {
      setSortBy('lastSession');
      setSortOrder('desc');
    }
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  // Handle page change
  const handlePageChange = (page) => {
    console.log('Changing to page:', page);
    console.log('Current pagination state:', pagination);
    setPagination(prev => {
      const newState = { ...prev, currentPage: page };
      console.log('New pagination state:', newState);
      return newState;
    });
  };

  // Handle view profile
  const handleViewProfile = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    if (patient) {
      setSelectedPatient(patient);
      setIsProfileModalOpen(true);
    }
  };

  // Handle schedule session
  const handleScheduleSession = (patientId) => {
    // Navigate to schedule session page
    console.log('Schedule session for patient:', patientId);
    // You can implement navigation here
  };

  // Handle close profile modal
  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
    setSelectedPatient(null);
  };

  // Loading skeleton
  if (loading && patients.length === 0) {
    return (
      <div className="bg-white min-h-screen p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">My Patients</h2>
        <p className="text-gray-600 mb-8">Manage and track your current patients here.</p>
        
        {/* Loading skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 shadow-sm animate-pulse">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
              <div className="h-3 bg-gray-200 rounded w-32 mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-28 mb-1"></div>
              <div className="h-3 bg-gray-200 rounded w-20 mb-4"></div>
              <div className="flex gap-2">
                <div className="flex-1 h-8 bg-gray-200 rounded"></div>
                <div className="flex-1 h-8 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen ">
        <h2 className="text-2xl font-semibold text-gray-900">My Patients</h2>
      <p className="text-gray-600 mt-2 mb-8">
  Manage and track your current patients here.
</p>
        
      {/* Error message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
      </div>
      )}

      {/* Filters */}
<div className="flex flex-wrap justify-between items-center gap-3 mb-6">
  {/* Left side controls */}
  <div className="flex flex-wrap items-center gap-3">
    {/* Search Input */}
      <div className="relative">
        <input
          type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search by name or email"
          className="w-60 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
      </div>
    </div>

    {/* Status Dropdown */}
     <div className="relative inline-block w-40">
            <select 
              value={statusFilter}
              onChange={handleStatusChange}
              className="appearance-none w-full border border-gray-300 bg-white rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Status: All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
  </select>
  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-black">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
    </div>

    {/* Sort Dropdown */}
    <div className="relative inline-block w-48">
            <select 
              value={sortBy === 'name' ? 'name' : 'lastSession'}
              onChange={handleSortChange}
              className="appearance-none w-full border border-gray-300 bg-white rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="name">Sort by: Name</option>
              <option value="lastSession">Sort by: Last Session</option>
  </select>
  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-black">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
</div>
</div>
  </div>

  {/* Right side button */}
  {/* <div className="mt-6 sm:mt-0">
    <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium">
      Add New Patient
    </button>
  </div> */}
</div>

      {/* Patient Cards */}
      {patients.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {patients.map((patient, index) => (
            <div key={patient.id} className="border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-2">
              <img src={patient.image} alt={patient.name} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <p className="font-semibold text-sm text-gray-900">{patient.name}</p>
                <p className="text-xs text-gray-500">#{patient.id}</p>
              </div>
              <span
                className={`ml-auto text-xs font-medium ${
                  patient.status === 'Active'
                    ? 'text-blue-600'
                    : 'text-gray-400'
                }`}
              >
                ● {patient.status}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">{patient.email}</p>
            <p className="text-sm text-gray-500 mb-1">
              Last Session: {patient.lastSession}
            </p>
            <div className="flex items-center gap-2 mb-4">
              <span className={`w-2 h-2 rounded-full ${dotColors[index % dotColors.length]}`}></span>
              <p className="text-sm text-gray-500">
                Assessment: {patient.assessment}
              </p>
            </div>
            <div className="flex gap-2">
                <button 
                  onClick={() => handleViewProfile(patient.id)}
                  className="flex-1 border border-blue-500 text-blue-600 text-sm font-medium py-1.5 rounded-md hover:bg-blue-50"
                >
                View Profile
              </button>
                <button 
                  onClick={() => handleScheduleSession(patient.id)}
                  className="flex-1 bg-blue-500 text-white text-sm font-medium py-1.5 rounded-md hover:bg-blue-600"
                >
                Schedule
              </button>
            </div>
          </div>
        ))}
      </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No patients found</h3>
          <p className="text-gray-500">
            {searchText || statusFilter ? 'Try adjusting your search or filter criteria.' : 'You don\'t have any patients assigned yet.'}
          </p>
        </div>
      )}

      {/* Pagination */}
      {patients.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={!pagination.hasPrevPage}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={!pagination.hasNextPage}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{(pagination.currentPage - 1) * pagination.limit + 1}</span> to <span className="font-medium">{Math.min(pagination.currentPage * pagination.limit, pagination.totalPatients)}</span> of{' '}
                <span className="font-medium">{pagination.totalPatients}</span> patients
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* Page numbers */}
                {(() => {
                  const totalPages = pagination.totalPages;
                  const currentPage = pagination.currentPage;
                  const pagesToShow = Math.min(5, totalPages);
                  
                  let startPage, endPage;
                  
                  if (totalPages <= 5) {
                    startPage = 1;
                    endPage = totalPages;
                  } else if (currentPage <= 3) {
                    startPage = 1;
                    endPage = 5;
                  } else if (currentPage >= totalPages - 2) {
                    startPage = totalPages - 4;
                    endPage = totalPages;
                  } else {
                    startPage = currentPage - 2;
                    endPage = currentPage + 2;
                  }
                  
                  const pages = [];
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(i);
                  }
                  
                  return pages.map(pageNum => {
                    const isActive = pageNum === currentPage;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          isActive
                            ? 'bg-blue-50 border-blue-500 text-blue-600'
                            : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  });
                })()}

                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Patient Profile Modal */}
      <PatientProfileModal
        isOpen={isProfileModalOpen}
        onClose={handleCloseProfileModal}
        patient={selectedPatient}
      />
    </div>
  );
};

export default Patients;
