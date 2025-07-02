import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import Header from "./landing/Header"; // Assuming Header is in this path
import {
  FaRegClock,
  FaLanguage,
  FaUser,
  FaStar,
  FaStarHalfAlt,
  FaRegComments,
  FaUserMd,
  FaAward,
  FaFileAlt,
  FaGraduationCap,
  FaCertificate,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import moment from "moment";
import { 
  userAPI, 
  availabilityAPI, 
  savePendingBooking, 
  canProceedWithBooking,
  createBookingData,
  bookingAPI
} from "../services/api";
import { tokenManager } from "../services/tokenManager";

const getLanguages = (doctor) => {
  const langs = (doctor.about && doctor.about.languages) || doctor.languages;
  if (Array.isArray(langs)) return langs.join(", ");
  if (typeof langs === "string") return langs;
  return "";
};

const DoctorDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("About");
  const [currentWeek, setCurrentWeek] = useState(moment().startOf("week"));
  const [days, setDays] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => {
    const params = new URLSearchParams(location.search);
    const dateFromUrl = params.get("date");
    if (dateFromUrl && moment(dateFromUrl, "YYYY-MM-DD", true).isValid()) {
      return dateFromUrl;
    }
    return moment().format("YYYY-MM-DD");
  });
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);

  const handleGoBack = () => {
    navigate(-1);
  };

  // Debug: Log initial state
  useEffect(() => {
    console.log('🚀 Component mounted with initial state:', {
      loading,
      error,
      doctor: !!doctor,
      id
    });
  }, []);

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      try {
        console.log('🔄 Starting to fetch doctor details for ID:', id);
        setLoading(true);
        setError(null);
        
        // Add a minimum loading time to ensure content loader is visible
        const startTime = Date.now();
        const minLoadingTime = 2000; // 2 seconds minimum for better visibility
        
        const response = await userAPI.getDoctorById(id);
        console.log('✅ Doctor details response:', response);
        
        if (!response || !response.doctor) {
          throw new Error('Invalid response from API - no doctor data found');
        }
        
        const doctorData = response.doctor;

        // Parse about data if it's a string
        let aboutData = doctorData.about;
        if (typeof aboutData === 'string') {
          try {
            aboutData = JSON.parse(aboutData);
          } catch (e) {
            aboutData = {};
          }
        }

        // Combine API data with fallback data to match component structure
        const fullDoctorDetails = {
          ...doctorData, // API data: _id, name, email, role, profileImage, about
          image: doctorData.profileImage
            ? (doctorData.profileImage.startsWith('https')
              ? doctorData.profileImage
              : `https://adhdrapidcare-be.algofolks.com${doctorData.profileImage}`)
            : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80",
          degrees: `${doctorData.role === "psychiatrist"
              ? "Psychiatrist"
              : "General Practitioner, MBBS"
            }`,
          experience: aboutData?.experience || "Experience not specified",
          languages: aboutData?.languages || "English",
          gender: aboutData?.gender || "Not specified",
          rating: 4.8,
          reviews: 32,
          sessions: "1000+",
          professionalSummary: aboutData?.professionalSummary || `Dr. ${doctorData.name} is an experienced ${doctorData.role} with a focus on patient care and treatment.`,
          educationAndCertifications: aboutData?.education ? [
            {
              title: aboutData.education,
              institution: "Medical University",
            }
          ] : [
            {
              title: "MBBS, FRACGP",
              institution: "Medical University",
            },
            {
              title: "Board Certification",
              institution: "General Practice Board",
            },
          ],
          areasOfExpertise: aboutData?.areasOfExpertise
            ? aboutData.areasOfExpertise.split(',').map(area => area.trim())
            : [
              "Mental Health",
              "ADHD Assessment",
              "Psychiatric Evaluation",
              "Treatment Planning",
              "Patient Care",
              "Therapeutic Support",
            ],
          specializations: aboutData?.specializations
            ? aboutData.specializations.split(',').map(spec => spec.trim())
            : [
              "Psychiatry",
              "Mental Health",
              "ADHD Treatment",
              "Patient Care",
            ],
          certifications: aboutData?.certifications
            ? aboutData.certifications.split(',').map(cert => cert.trim())
            : [
              "Board Certification in Psychiatry",
              "Medical License",
              "Professional Membership",
            ],
        };

        console.log('✅ Setting doctor data:', fullDoctorDetails);
        setDoctor(fullDoctorDetails);
        
        // Ensure minimum loading time
        const elapsedTime = Date.now() - startTime;
        if (elapsedTime < minLoadingTime) {
          await new Promise(resolve => setTimeout(resolve, minLoadingTime - elapsedTime));
        }
        
      } catch (err) {
        console.error('❌ Error fetching doctor details:', err);
        setError("Failed to fetch doctor details.");
      } finally {
        console.log('✅ Setting loading to false');
        setLoading(false);
      }
    };

    if (id) {
      fetchDoctorDetails();
    }
  }, [id]);

  useEffect(() => {
    const weekStart = currentWeek;
    const weekDays = [];
    for (let i = 0; i <= 6; i++) {
      weekDays.push(moment(weekStart).add(i, "days"));
    }
    setDays(weekDays);
  }, [currentWeek]);

  useEffect(() => {
    if (selectedDate) {
      const fetchSlots = async () => {
        setSlotsLoading(true);
        setSlotsError(null);
        setAvailableSlots([]);
        try {
          const response = await availabilityAPI.getAvailableSlots(
            id,
            selectedDate
          );
          setAvailableSlots(response.availableSlots || []);
        } catch (err) {
          setSlotsError("Failed to fetch available slots. Please try again.");
          console.error("Error fetching slots:", err);
        } finally {
          setSlotsLoading(false);
        }
      };
      fetchSlots();
    }
  }, [selectedDate, id]);

  useEffect(() => {
    // Sync URL with selectedDate state
    if (selectedDate) {
      const params = new URLSearchParams(location.search);
      if (params.get("date") !== selectedDate) {
        navigate(`/doctor/${id}?date=${selectedDate}`, { replace: true });
      }
    }
  }, [selectedDate, id, navigate, location.search]);

  const handlePrevWeek = () => {
    setCurrentWeek(currentWeek.clone().subtract(1, "week"));
  };

  const handleNextWeek = () => {
    setCurrentWeek(currentWeek.clone().add(1, "week"));
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleTimeSelect = async (time, endTime) => {
    const user = tokenManager.getUser();
    if (!user) {
      navigate('/login');
      return;
    }

    // Optionally, check if assessment is completed here

    try {
      const bookingData = {
        doctorId: id, // doctor id from route or state
        patientId: user.id || user._id,
        date: selectedDate, // from your date picker
        startTime: time,
        endTime: endTime,
      };
      const response = await bookingAPI.bookSlot(bookingData);
      if (response && response.session && response.session.id) {
        navigate(`/success?session_id=${response.session.id}`);
      } else {
        alert('Booking failed. Please try again.');
      }
    } catch (err) {
      // handle error, show message
      alert('Booking failed. Please try again.');
    }
  };

  const isDateBeforeToday = (date) => {
    return date.isBefore(moment(), "day");
  };

  const times = ["09:00 AM", "10:30 AM", "02:00 PM", "03:30 PM"];

  // Debug logging
  console.log('🔍 Current state:', { loading, error, doctor: !!doctor, id });

  // Test loading state - you can remove this after testing
  const testLoading = () => {
    setLoading(true);
    setDoctor(null);
    setError(null);
    setTimeout(() => {
      setLoading(false);
      // Reload the page to restore data
      window.location.reload();
    }, 3000);
  };

  if (loading) {
    console.log('🎨 Rendering content loader');
    return (
      <div className="bg-gray-50 min-h-screen">
        {/* <Header /> */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Test Button - Remove this after testing */}
          {/* <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-800 mb-2">Content Loader Test</h3>
            <p className="text-xs text-blue-700 mb-3">Click the button below to see the content loader in action:</p>
            <button
              onClick={testLoading}
              className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
            >
              Show Content Loader (3 seconds)
            </button>
          </div> */}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Doctor Info Skeleton */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="mb-4">
                  <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse"></div>
                </div>
                <div className="flex flex-col sm:flex-row items-start">
                  <div className="h-28 w-28 rounded-full bg-gray-200 animate-pulse mx-auto sm:mx-0"></div>
                  <div className="ml-0 sm:ml-6 mt-4 sm:mt-0 flex-1 w-full">
                    <div className="h-8 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <div className="h-6 bg-gray-200 rounded-full animate-pulse w-24"></div>
                      <div className="h-6 bg-gray-200 rounded-full animate-pulse w-20"></div>
                      <div className="h-6 bg-gray-200 rounded-full animate-pulse w-16"></div>
                    </div>
                  </div>
                </div>
                <div className="mt-6 p-4 bg-gray-100 rounded-lg flex flex-col sm:flex-row items-center sm:justify-between space-y-4 sm:space-y-0">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                </div>
              </div>

              {/* Tabs Skeleton */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="border-b border-gray-200">
                  <div className="flex space-x-8">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                  </div>
                </div>
                <div className="py-6 space-y-6">
                  <div>
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-48 mb-4"></div>
                    <div className="space-y-2">
                      <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-5/6"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-4/6"></div>
                    </div>
                  </div>
                  <div>
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-56 mb-4"></div>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse mr-4"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-32 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded animate-pulse w-40"></div>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="w-6 h-6 bg-gray-200 rounded animate-pulse mr-4"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-36 mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded animate-pulse w-44"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="h-6 bg-gray-200 rounded animate-pulse w-40 mb-4"></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                      {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div key={item} className="flex items-center">
                          <div className="w-5 h-5 bg-gray-200 rounded animate-pulse mr-3"></div>
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              {/* Booking Skeleton */}
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="h-6 bg-gray-200 rounded animate-pulse w-40 mb-4"></div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-9 h-9 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                  <div className="w-9 h-9 bg-gray-200 rounded animate-pulse"></div>
                </div>
                <div className="bg-gray-100 rounded-lg p-2">
                  <div className="flex justify-between text-sm text-center">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <div key={day} className="py-2 px-1 rounded-lg flex-1">
                        <div className="h-3 bg-gray-200 rounded animate-pulse w-8 mx-auto mb-1"></div>
                        <div className="h-6 bg-gray-200 rounded animate-pulse w-6 mx-auto"></div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-6">
                  <div className="h-5 bg-gray-200 rounded animate-pulse w-48 mb-4"></div>
                  <div className="space-y-2">
                    <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>

              {/* Specializations Skeleton */}
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <div className="h-6 bg-gray-200 rounded animate-pulse w-32 mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((item) => (
                    <div key={item} className="flex items-center">
                      <div className="w-5 h-5 bg-gray-200 rounded animate-pulse mr-3"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications Skeleton */}
              <div className="bg-white p-6 rounded-lg border border-gray-200">
                <div className="h-6 bg-gray-200 rounded animate-pulse w-28 mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="flex items-center">
                      <div className="w-5 h-5 bg-gray-200 rounded animate-pulse mr-3"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-40"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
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
            onClick={handleGoBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Doctor not found.</p>
          <button
            onClick={handleGoBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* <Header /> */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Doctor Info */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="mb-4">
                <button
                  onClick={handleGoBack}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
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
              </div>
              <div className="flex flex-col sm:flex-row items-start">
                <img
                  className="h-28 w-28 rounded-full flex-shrink-0 mx-auto sm:mx-0"
                  src={doctor.image}
                  alt={doctor.name}
                />
                <div className="ml-0 sm:ml-6 mt-4 sm:mt-0 flex-1 w-full">
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center sm:text-left">
                    {doctor.name}
                  </h1>
                  <p className="text-gray-700 mt-1 text-center sm:text-left">
                    {doctor.degrees}
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3 text-sm text-gray-800">
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                      <FaRegClock className="mr-2" />
                      {(doctor.about && doctor.about.experience) || doctor.experience}
                    </span>
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                      <FaLanguage className="mr-2" />
                      {getLanguages(doctor)}
                    </span>
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                      <FaUser className="mr-2" />
                      {(doctor.about && doctor.about.gender) || doctor.gender}
                    </span>
                  </div>
                  {/* <div className="mt-4 flex flex-col sm:flex-row gap-3">
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition w-full sm:w-auto">
                      Book Appointment
                    </button>
                    <button className="border border-gray-300 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition w-full sm:w-auto">
                      Send Message
                    </button>
                  </div> */}
                </div>
              </div>
              {/* <div className="mt-6 p-4 bg-gray-100 rounded-lg flex flex-col sm:flex-row items-center sm:justify-between text-gray-800 text-sm space-y-4 sm:space-y-0">
                <div className="flex items-center">
                  <div className="flex text-yellow-400">
                    <FaStar />
                    <FaStar />
                    <FaStar />
                    <FaStar />
                    <FaStarHalfAlt />
                  </div>
                  <span className="ml-2 font-bold">{doctor.rating}/5</span>
                </div>
                <div className="flex items-center">
                  <FaRegComments className="mr-2" />
                  <span className="font-semibold">
                    {doctor.reviews} Patient Reviews
                  </span>
                </div>
                <div className="flex items-center">
                  <FaUserMd className="mr-2" />
                  <span className="font-semibold">
                    {doctor.sessions} Sessions
                  </span>
                </div>
              </div> */}
            </div>

            {/* Tabs */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <nav
                  className="-mb-px flex space-x-8 overflow-x-auto"
                  aria-label="Tabs"
                >
                  {/* {["About", "Reviews", "Session Types", "FAQs"].map((tab) => ( */}
                  {["About"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`${
                        activeTab === tab
                          ? "border-blue-600 text-blue-600"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    >
                      {tab}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="py-6">
                {activeTab === "About" && (
                  <div className="space-y-8">
                    {/* Professional Summary */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Professional Summary
                      </h3>
                      <p className="mt-2 text-gray-600">
                        {(doctor.about && doctor.about.professionalSummary) || doctor.professionalSummary}
                      </p>
                    </div>

                    {/* Education & Certifications */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Education & Certifications
                      </h3>
                      <ul className="mt-4 space-y-4">
                        {doctor.about && doctor.about.education ? (
                          <li className="flex items-start">
                            <div className="flex-shrink-0 pt-1">
                              <FaGraduationCap className="text-blue-600 text-2xl" />
                            </div>
                            <div className="ml-4">
                              <p className="font-semibold text-gray-800">
                                {doctor.about.education}
                              </p>
                              <p className="text-gray-600">Medical University</p>
                            </div>
                          </li>
                        ) : (
                          doctor.educationAndCertifications && doctor.educationAndCertifications.map((item, index) => (
                            <li key={index} className="flex items-start">
                              <div className="flex-shrink-0 pt-1">
                                {item.title.includes("Board") ? (
                                  <FaCertificate className="text-blue-600 text-2xl" />
                                ) : (
                                  <FaGraduationCap className="text-blue-600 text-2xl" />
                                )}
                              </div>
                              <div className="ml-4">
                                <p className="font-semibold text-gray-800">
                                  {item.title}
                                </p>
                                <p className="text-gray-600">{item.institution}</p>
                              </div>
                            </li>
                          ))
                        )}
                        {doctor.about && doctor.about.certifications && (
                          <li className="flex items-start">
                            <div className="flex-shrink-0 pt-1">
                              <FaCertificate className="text-blue-600 text-2xl" />
                            </div>
                            <div className="ml-4">
                              <p className="font-semibold text-gray-800">
                                {doctor.about.certifications}
                              </p>
                              <p className="text-gray-600">General Practice Board</p>
                            </div>
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Areas of Expertise */}
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Areas of Expertise
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 mt-4">
                        {(doctor.about && doctor.about.areasOfExpertise
                          ? doctor.about.areasOfExpertise.split(',').map((area) => area.trim())
                          : doctor.areasOfExpertise
                        ).map((area, idx) => (
                          <div key={idx} className="flex items-center">
                            <FaCheckCircle className="text-blue-600 mr-2" />
                            <span className="text-gray-800">{area}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* {activeTab === "Reviews" && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-gray-900">
                        Patient Reviews
                      </h3>
                      <div className="flex items-center">
                        <div className="flex text-yellow-400 mr-2">
                          <FaStar />
                          <FaStar />
                          <FaStar />
                          <FaStar />
                          <FaStarHalfAlt />
                        </div>
                        <span className="font-bold text-gray-800">
                          {doctor.rating}/5 ({doctor.reviews} reviews)
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {[
                        {
                          name: "Sarah Johnson",
                          rating: 5,
                          date: "2 weeks ago",
                          comment:
                            "Dr. Ankur was very professional and took the time to listen to all my concerns. The consultation was thorough and I felt well-cared for.",
                          avatar:
                            "https://randomuser.me/api/portraits/women/32.jpg",
                        },
                        {
                          name: "Michael Chen",
                          rating: 4,
                          date: "1 month ago",
                          comment:
                            "Great experience with Dr. Ankur. He explained everything clearly and made me feel comfortable throughout the session.",
                          avatar:
                            "https://randomuser.me/api/portraits/men/45.jpg",
                        },
                        {
                          name: "Emily Rodriguez",
                          rating: 5,
                          date: "3 weeks ago",
                          comment:
                            "Excellent doctor! Very knowledgeable and caring. I would highly recommend Dr. Ankur to anyone looking for quality healthcare.",
                          avatar:
                            "https://randomuser.me/api/portraits/women/28.jpg",
                        },
                        {
                          name: "David Thompson",
                          rating: 4,
                          date: "2 months ago",
                          comment:
                            "Professional and efficient. Dr. Ankur addressed my health concerns effectively and provided clear treatment recommendations.",
                          avatar:
                            "https://randomuser.me/api/portraits/men/67.jpg",
                        },
                        {
                          name: "Lisa Wang",
                          rating: 5,
                          date: "1 month ago",
                          comment:
                            "Dr. Ankur is amazing! He's very patient and explains medical terms in a way that's easy to understand. Highly recommend!",
                          avatar:
                            "https://randomuser.me/api/portraits/women/55.jpg",
                        },
                      ].map((review, index) => (
                        <div
                          key={index}
                          className="border border-gray-200 rounded-lg p-4"
                        >
                          <div className="flex items-start space-x-3">
                            <img
                              src={review.avatar}
                              alt={review.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-gray-900">
                                  {review.name}
                                </h4>
                                <span className="text-sm text-gray-500">
                                  {review.date}
                                </span>
                              </div>
                              <div className="flex items-center mt-1">
                                {[...Array(5)].map((_, i) => (
                                  <FaStar
                                    key={i}
                                    className={`${
                                      i < review.rating
                                        ? "text-yellow-400"
                                        : "text-gray-300"
                                    } text-sm`}
                                  />
                                ))}
                              </div>
                              <p className="mt-2 text-gray-600 text-sm">
                                {review.comment}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )} */}

                {activeTab === "Session Types" && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">
                      No session types available at the moment.
                    </p>
                  </div>
                )}

                {activeTab === "FAQs" && (
                  <div className="text-center py-8">
                    <p className="text-gray-500">
                      No FAQs available at the moment.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Book Appointment
              </h3>
              <div className="flex items-center justify-between mb-4">
                {!currentWeek.isSame(moment().startOf("week"), "week") ? (
                  <button
                    onClick={handlePrevWeek}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <FaChevronLeft />
                  </button>
                ) : (
                  <div className="w-9 h-9" />
                )}
                <div className="text-center font-semibold">
                  {currentWeek.format("MMMM YYYY")}
                </div>
                <button
                  onClick={handleNextWeek}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <FaChevronRight />
                </button>
              </div>
              <div className="bg-gray-100 rounded-lg p-2">
                <div className="flex justify-between text-sm text-center text-gray-500">
                  {days.map((day) => {
                    const isBeforeToday = isDateBeforeToday(day);
                    const isSelected =
                      day.format("YYYY-MM-DD") === selectedDate;
                    return (
                      <div
                        key={day.format("YYYY-MM-DD")}
                        onClick={() =>
                          !isBeforeToday &&
                          handleDateSelect(day.format("YYYY-MM-DD"))
                        }
                        className={`py-2 px-1 rounded-lg flex-1 ${
                          isSelected
                            ? "bg-blue-600 text-white cursor-pointer"
                            : isBeforeToday
                            ? "text-gray-400 cursor-not-allowed"
                            : "cursor-pointer"
                        }`}
                      >
                        <div>{day.format("ddd")}</div>
                        <div
                          className={`font-bold text-lg mt-1 ${
                            !isSelected && !isBeforeToday ? "text-gray-600" : ""
                          }`}
                        >
                          {day.format("D")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Available Slots Section */}
              <div className="mt-6">
                {selectedDate && (
                  <div className="mb-4">
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">
                      Available Slots for{" "}
                      {moment(selectedDate).format("MMMM D, YYYY")}
                    </h4>

                    {slotsLoading && (
                      <div className="space-y-2" data-testid="slots-skeleton-loader">
                        {[...Array(5)].map((_, idx) => (
                          <div
                            key={idx}
                            className="h-12 bg-gray-200 rounded animate-pulse mb-2"
                          ></div>
                        ))}
                      </div>
                    )}

                    {slotsError && (
                      <div className="text-center py-4">
                        <p className="text-red-600 text-sm">{slotsError}</p>
                        <button
                          onClick={() => handleDateSelect(selectedDate)}
                          className="mt-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    {!slotsLoading &&
                      !slotsError &&
                      availableSlots.length === 0 && (
                        <div className="text-center py-4">
                          <p className="text-gray-500 text-sm">
                            No available slots for this date.
                          </p>
                        </div>
                      )}

                    {!slotsLoading &&
                      !slotsError &&
                      availableSlots.length > 0 && (
                        <div className={`space-y-2 ${availableSlots.length > 5 ? 'max-h-64 overflow-y-auto pr-2' : ''}`}>
                          {availableSlots.map((slot, index) => (
                            <button
                              key={index}
                              onClick={() => handleTimeSelect(slot.start, slot.end)}
                              className={`w-full text-center p-3 rounded-lg border transition-colors ${
                                selectedTime === slot.start
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "border-gray-300 hover:bg-gray-100 text-gray-800"
                              }`}
                            >
                              {slot.start} - {slot.end}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                )}

                {!selectedDate && (
                  <div className="text-center py-8">
                    <p className="text-gray-500 text-sm">
                      Please select a date to view available slots.
                    </p>
                  </div>
                )}
              </div>

              {/* Specializations Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Specializations</h3>
                <div className="space-y-3">
                  {(doctor.about && doctor.about.specializations
                    ? doctor.about.specializations.split(',').map((spec) => spec.trim())
                    : doctor.specializations
                  ).map((spec, idx) => (
                    <div key={idx} className="flex items-center">
                      <FaAward className="text-blue-600 mr-2" />
                      <span className="text-gray-800">{spec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications Card */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Certifications</h3>
                <div className="space-y-3">
                  {(doctor.about && doctor.about.certifications
                    ? doctor.about.certifications.split(',').map((cert) => cert.trim())
                    : doctor.certifications
                  ).map((cert, idx) => (
                    <div key={idx} className="flex items-center">
                      <FaFileAlt className="text-blue-600 mr-2" />
                      <span className="text-gray-800">{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetails;
