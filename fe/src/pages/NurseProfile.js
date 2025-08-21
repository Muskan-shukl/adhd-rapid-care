import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaMapMarkerAlt, FaStar, FaPhone, FaEnvelope, FaUser, FaCertificate } from "react-icons/fa";
import { userAPI } from "../services/api";

const NurseProfile = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };


  const { id } = useParams();
  
  // Sample nurse data as fallback
  const sampleNurseData = {
    name: "Lilly",
    specialization: "Registered Nurse",
    isCertified: true,
    experience: "5+ years",
    languages: "English, Hindi",
    description: "Experienced nurse with focus on patient care and treatment",
    image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80"
  };

  const [nurseData, setNurseData] = useState(sampleNurseData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch nurse data from API
  useEffect(() => {
    const fetchNurse = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await userAPI.filterUsers({
          role: 'nurse',
          page: 1,
          limit: 100 // Get more nurses to find the specific one
        });
        
        const nursesData = response.users || [];
        
        // Find the specific nurse by ID
        const specificNurse = nursesData.find(nurse => nurse._id === id);
        
        if (specificNurse) {
          // Transform API data to match the expected format
          const transformedNurse = {
            id: specificNurse._id,
            name: specificNurse.name || "Nurse",
            isCertified: specificNurse.isCertified || false,
            experience: specificNurse.experience || "Experience not specified",
            languages: specificNurse.languages || "English",
            gender: specificNurse.gender || "Not specified",
            description: specificNurse.description || `${specificNurse.name} is an experienced ${specificNurse.role} with a focus on patient care and treatment.`,
            image: specificNurse.profileImage 
              ? (specificNurse.profileImage.startsWith('https') 
                  ? specificNurse.profileImage 
                  : `https://adhdrapidcare-be.algofolks.com${specificNurse.profileImage}`)
              : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80",
            phone: specificNurse.phone || "Not provided",
            email: specificNurse.email || "Not provided",
            location: specificNurse.location || "Location not specified"
          };
          
          setNurseData(transformedNurse);
        } else {
          setError("Nurse not found");
        }
      } catch (err) {
        console.error("Error fetching nurse:", err);
        setError("Failed to load nurse profile");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchNurse();
    }
  }, [id]);

  const handleCheckAvailability = () => {
    navigate(`/nurses/details/${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading nurse profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Main Content */}
      <main className="flex-grow py-12 container mx-auto px-4 sm:px-6 lg:px-8">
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
                Nurse Profile
              </h1>
              <p className="text-gray-600">
                View details, expertise, and availability of ADHD-trained healthcare professionals.
              </p>
            </div>
          </div>

          {/* Profile Content */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="flex flex-col lg:flex-row">
              {/* Profile Picture Section - Left Side (1/3 width) */}
              <div className="lg:w-1/3 p-1 flex flex-col items-center justify-center bg-gray-50">
                <div className="w-full h-full relative rounded-lg overflow-hidden  bg-gradient-to-br from-blue-400 to-blue-600">
                  <img
                    className="absolute inset-0 w-full h-full object-cover transition-all duration-300 cursor-pointer"
                    src={nurseData.image}
                    alt={`${nurseData.name} Profile`}

                  />
                </div>
              </div>

              {/* Details Section - Right Side (2/3 width) */}
              <div className="lg:w-2/3 p-8">
                {/* User Identification */}
                <div className="mb-6">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {nurseData.name}
                  </h1>
                  <p className="text-lg text-blue-600 mb-2">
                    {nurseData.specialization}
                  </p>
                </div>

                {/* Rating */}
                <div className="mb-6">
                  <div className="flex items-center">
                    <span className="text-2xl font-bold text-gray-900 mr-3">4.8</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FaStar 
                          key={star} 
                          className={`w-5 h-5 ${star <= 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-gray-600">(24 reviews)</span>
                  </div>
                </div>

                {/* Profile Information */}
                <div className="space-y-6 mb-8">
                  {/* Contact Information */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                      <FaUser className="mr-2" />
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <FaPhone className="mr-3 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Phone</p>
                          <p className="text-gray-900">{nurseData.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <FaEnvelope className="mr-3 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="text-gray-900">{nurseData.email}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Professional Details */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Professional Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
                        <p className="text-gray-900">{nurseData.experience}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Languages</label>
                        <p className="text-gray-900">{nurseData.languages}</p>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">About</h3>
                    <p className="text-gray-700 leading-relaxed">
                      {nurseData.description}
                    </p>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex w-full items-center justify-center">       
                  <button 
                    onClick={handleCheckAvailability}
                    className="flex items-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-lg font-medium shadow-lg hover:shadow-xl"
                  >
                    Check Availability
                  </button>               
                </div>
              </div>
            </div>
          </div>

      </main>
    </div>


  );
};

export default NurseProfile;
