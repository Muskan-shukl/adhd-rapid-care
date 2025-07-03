import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./landing/Header";
import { userAPI } from "../services/api"; // Import the API service

// Skeleton Loader Component for Doctor Cards
const DoctorCardSkeleton = () => (
  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
    <div className="flex items-start gap-6">
      {/* Profile Image Skeleton */}
      <div className="w-24 h-24 bg-gray-200 rounded-full animate-pulse flex-shrink-0"></div>
      
      <div className="flex-1 min-w-0">
        {/* Name Skeleton */}
        <div className="h-6 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
        
        {/* Specialization Skeleton */}
        <div className="h-4 bg-gray-200 rounded w-24 mb-3 animate-pulse"></div>

        {/* Details Skeleton */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
            </div>
          </div>
        </div>

        {/* Availability Skeleton */}
        <div className="h-4 bg-gray-200 rounded w-32 mb-3 animate-pulse"></div>

        {/* Description Skeleton */}
        <div className="space-y-2 mb-6">
          <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
        </div>

        {/* Button Skeleton */}
        <div className="h-5 bg-gray-200 rounded w-20 animate-pulse"></div>
      </div>
    </div>
  </div>
);

const DoctorList = () => {
  const navigate = useNavigate();

  // State for API data
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Fetch doctors data from API
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        const response = await userAPI.getDoctorsList(currentPage, 10);
        const doctorsData = response.doctors || [];

        // Parse about data and transform API data to match the expected format
        const transformedDoctors = doctorsData.map((doctor, index) => {
          // Parse about data if it's a string
          let aboutData = doctor.about;
          if (typeof aboutData === 'string') {
            try {
              aboutData = JSON.parse(aboutData);
            } catch (e) {
              aboutData = {};
            }
          }

          return {
            id: doctor._id,
            name: doctor.name,
            specialization: `${
              doctor.role === "psychiatrist" ? "Psychiatrist" : "Doctor"
            }`,
            languages: aboutData?.languages || "English",
            gender: aboutData?.gender || "Not specified",
            experience: aboutData?.experience || "Experience not specified",
            availability: "Available for booking", // Will be updated when availability API is integrated
            description: aboutData?.professionalSummary || `Dr. ${doctor.name} is an experienced ${doctor.role} with a focus on patient care and treatment. Specialized in mental health and well-being.`,
            image: doctor.profileImage 
              ? (doctor.profileImage.startsWith('https') 
                  ? doctor.profileImage 
                : `https://adhdrapidcare-be.algofolks.com${doctor.profileImage}`)
              : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80",
          };
        });

        setDoctors(transformedDoctors);
        setTotalPages(response.pagination?.totalPages || 1);
      } catch (err) {
        console.error("Error fetching doctors:", err);
        setError("Failed to load doctors");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [currentPage]);

  const handleViewProfile = (doctorId) => {
    navigate(`/doctor/${doctorId}`);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sticky Header */}
      {/* <div className="sticky top-0 z-50 bg-white shadow">
        <Header />
      </div> */}

      {/* Main Content */}
      <main className="flex-grow py-12 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-left mb-8">
          <div className="flex items-start gap-3 mb-4">
            <button
              onClick={handleGoBack}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors mt-1"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-800 mb-1">
                Find a Doctor
              </h1>
              <p className="text-gray-600">
                Connect with qualified healthcare professionals
              </p>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="flex items-center justify-center h-64 mb-8">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={handleGoBack}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
              >
                Go Back
              </button>
            </div>
          </div>
        )}

        {/* Doctor Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {loading ? (
            // Show skeleton loaders while loading
            Array.from({ length: 6 }).map((_, index) => (
              <DoctorCardSkeleton key={index} />
            ))
          ) : (
            // Show actual doctor cards when loaded
            doctors.map((doc, index) => (
              <div
                key={doc.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 p-4 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover flex-shrink-0 mb-4 sm:mb-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-1">
                      {doc.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-blue-600 mb-3">
                      {doc.specialization}
                    </p>
                    <div className="text-xs sm:text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <img
                          src="/images/SVG (17).svg"
                          alt="Language"
                          className="w-4 h-4 opacity-60"
                        />
                        <span>Speaks: {doc.languages}</span>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="2"
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                          <span>{doc.gender}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <img
                            src="/images/SVG (18).svg"
                            alt="Experience"
                            className="w-4 h-4 opacity-60"
                          />
                          <span>{doc.experience}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-blue-600 mb-3">
                      Available: {doc.availability}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-500 mb-6 leading-relaxed line-clamp-2">
                      {doc.description}
                    </p>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => handleViewProfile(doc.id)}
                        className="text-xs sm:text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors w-full sm:w-auto"
                      >
                        View Profile
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination - Only show when not loading and no error */}
        {!loading && !error && totalPages > 0 && (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                ></path>
              </svg>
            </button>

            {[...Array(totalPages)].map((_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`w-8 h-8 rounded-full text-sm font-medium transition-colors ${
                    currentPage === pageNumber
                      ? "bg-blue-500 text-white"
                      : "bg-white border border-gray-300 hover:bg-gray-100 text-gray-700"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5l7 7-7 7"
                ></path>
              </svg>
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default DoctorList;