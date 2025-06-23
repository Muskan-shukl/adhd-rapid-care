import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./landing/Header";
import { userAPI } from "../services/api"; // Import the API service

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

        // Transform API data to match the expected format
        const transformedDoctors = doctorsData.map((doctor, index) => ({
          id: doctor._id,
          name: doctor.name,
          specialization: `${
            doctor.role === "psychiatrist" ? "Psychiatrist" : "Doctor"
          }`,
          languages: "English", // Hardcoded as not in API
          gender: "Not specified", // Hardcoded as not in API
          experience: "5+ years", // Hardcoded as not in API
          availability: "Tomorrow, 8:40 AM", // Hardcoded as not in API
          description: `Dr. ${doctor.name} is an experienced ${doctor.role} with a focus on patient care and treatment. Specialized in mental health and well-being.`,
          image:
            doctor.profileImage ||
            "https://randomuser.me/api/portraits/men/31.jpg",
        }));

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

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="sticky top-0 z-50 bg-white shadow">
          <Header />
        </div>
        <main className="flex-grow pt-28 pb-12 container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading doctors...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="sticky top-0 z-50 bg-white shadow">
          <Header />
        </div>
        <main className="flex-grow pt-28 pb-12 container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center h-64">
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
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white shadow">
        <Header />
      </div>

      {/* Main Content */}
      <main className="flex-grow pt-28 pb-12 container mx-auto px-4 sm:px-6 lg:px-8">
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

        {/* Doctor Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {doctors.map((doc, index) => (
            <div
              key={doc.id}
              className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
            >
              <div className="flex items-start gap-6">
                <img
                  src={doc.image}
                  alt={doc.name}
                  className="w-24 h-24 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {doc.name}
                  </h3>
                  <p className="text-sm font-medium text-blue-600 mb-3">
                    {doc.specialization}
                  </p>

                  <div className="text-sm text-gray-600 mb-4">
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

                  <p className="text-sm font-semibold text-blue-600 mb-3">
                    Available: {doc.availability}
                  </p>

                  <p className="text-sm text-gray-500 mb-6 leading-relaxed line-clamp-2">
                    {doc.description}
                  </p>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleViewProfile(doc.id)}
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 0 && (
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
