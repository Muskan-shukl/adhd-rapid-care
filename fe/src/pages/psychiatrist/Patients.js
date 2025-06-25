import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';

const dotColors = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-yellow-500',
  'bg-indigo-500',
  'bg-gray-500',
];

const Patients = () => {
  // State for patients data
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPatients, setTotalPatients] = useState(0);
  const [limit] = useState(10);
  
  // State for filters
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  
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
        page: currentPage,
        limit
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
          address: patient.address
        }));

        setPatients(transformedPatients);
        setTotalPages(response.pagination?.totalPages || 1);
        setTotalPatients(response.pagination?.total || 0);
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
  }, [doctorId, currentPage, searchText, statusFilter, sortBy, sortOrder]);

  // Handle search with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(1); // Reset to first page when searching
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchText]);

  // Handle status filter change
  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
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
    setCurrentPage(1);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Handle view profile
  const handleViewProfile = (patientId) => {
    // Navigate to patient profile page
    console.log('View profile for patient:', patientId);
    // You can implement navigation here
  };

  // Handle schedule session
  const handleScheduleSession = (patientId) => {
    // Navigate to schedule session page
    console.log('Schedule session for patient:', patientId);
    // You can implement navigation here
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
    <div className="bg-white min-h-screen p-6">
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
        <div className="mt-6 sm:mt-0">
          <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium">
            Add New Patient
          </button>
        </div>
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
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-8 text-sm text-gray-500">
          <p>Showing {((currentPage - 1) * limit) + 1}–{Math.min(currentPage * limit, totalPatients)} of {totalPatients} patients</p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-8 h-8 rounded-md border text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ←
            </button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-8 h-8 rounded-md border ${
                    currentPage === pageNum
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 rounded-md border text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;
