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
  createBookingData 
} from "../services/api";
import { tokenManager } from "../services/tokenManager";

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

  useEffect(() => {
    const fetchDoctorDetails = async () => {
      try {
        setLoading(true);
        const response = await userAPI.getDoctorById(id);
        const doctorData = response.doctor;

        // Combine API data with hardcoded data to match component structure
        const fullDoctorDetails = {
          ...doctorData, // API data: _id, name, email, role, profileImage
          image:
            doctorData.profileImage ||
            "https://randomuser.me/api/portraits/men/31.jpg",
          degrees: `${
            doctorData.role === "psychiatrist"
              ? "Psychiatrist"
              : "General Practitioner, MBBS"
          }`,
          experience: "10+ Years Experience",
          languages: ["English", "Hindi"],
          gender: "Male",
          rating: 4.8,
          reviews: 32,
          sessions: "1000+",
          professionalSummary: `Dr. ${doctorData.name} is an experienced ${doctorData.role} with a focus on preventive care and chronic disease management. Specialized in family medicine and more.`,
          educationAndCertifications: [
            {
              title: "MBBS, FRACGP",
              institution: "Medical University",
            },
            {
              title: "Board Certification",
              institution: "General Practice Board",
            },
          ],
          areasOfExpertise: [
            "Preventive Care",
            "Chronic Disease Management",
            "Family Medicine",
            "General Health Checkups",
            "Vaccination",
            "Health Screening",
          ],
          specializations: [
            "General Practice",
            "Family Medicine",
            "Preventive Healthcare",
            "Chronic Disease Management",
          ],
          certifications: [
            "Board Certification in General Practice",
            "Medical License",
            "Professional Membership",
          ],
        };

        setDoctor(fullDoctorDetails);
      } catch (err) {
        setError("Failed to fetch doctor details.");
        console.error("Error fetching doctor:", err);
      } finally {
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

  const handleTimeSelect = (time, endTime) => {
    // Check if user can proceed with booking using reusable function
    if (!canProceedWithBooking()) {
      // Save intended booking info using reusable function
      const bookingData = {
        doctorId: id,
        doctorName: doctor?.name,
        selectedDate,
        selectedTime: time,
        selectedEndTime: endTime,
        redirectTo: '/payment'
      };
      savePendingBooking(bookingData);
      
      // Redirect to login
      navigate('/login');
      return;
    }

    // If authenticated, proceed directly to payment
    const user = tokenManager.getUser();
    const bookingData = createBookingData(
      id,
      user.id || user._id,
      selectedDate,
      time,
      endTime
    );

    navigate("/payment", {
      state: {
        ...bookingData,
        doctorName: doctor?.name,
        patientId: user.id || user._id
      },
    });
  };

  const isDateBeforeToday = (date) => {
    return date.isBefore(moment(), "day");
  };

  const times = ["09:00 AM", "10:30 AM", "02:00 PM", "03:30 PM"];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctor details...</p>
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
      <Header />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-12">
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
                      {doctor.experience}
                    </span>
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                      <FaLanguage className="mr-2" />
                      {doctor.languages.join(", ")}
                    </span>
                    <span className="flex items-center bg-gray-100 px-3 py-1 rounded-full">
                      <FaUser className="mr-2" />
                      {doctor.gender}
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
              <div className="mt-6 p-4 bg-gray-100 rounded-lg flex flex-col sm:flex-row items-center sm:justify-between text-gray-800 text-sm space-y-4 sm:space-y-0">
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
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <nav
                  className="-mb-px flex space-x-8 overflow-x-auto"
                  aria-label="Tabs"
                >
                  {/* {["About", "Reviews", "Session Types", "FAQs"].map((tab) => ( */}
                  {["About", "Reviews"].map((tab) => (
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
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Professional Summary
                      </h3>
                      <p className="mt-2 text-gray-600">
                        {doctor.professionalSummary}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Education & Certifications
                      </h3>
                      <ul className="mt-4 space-y-4">
                        {doctor.educationAndCertifications.map(
                          (item, index) => (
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
                                <p className="text-gray-600">
                                  {item.institution}
                                </p>
                              </div>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        Areas of Expertise
                      </h3>
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2">
                        {doctor.areasOfExpertise.map((item, index) => (
                          <div key={index} className="flex items-center">
                            <FaCheckCircle className="text-blue-600 mr-3 text-xl" />
                            <span className="text-gray-800">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "Reviews" && (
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
                )}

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
                      <div className="text-center py-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                        <p className="mt-2 text-sm text-gray-600">
                          Loading available slots...
                        </p>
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
                        <div className="space-y-2">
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
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                Specializations
              </h3>
              <ul className="mt-4 space-y-3">
                {doctor.specializations.map((item, index) => (
                  <li key={index} className="flex items-center text-gray-800">
                    <FaAward className="text-blue-600 mr-3 text-xl" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                Certifications
              </h3>
              <ul className="mt-4 space-y-3">
                {doctor.certifications.map((item, index) => (
                  <li key={index} className="flex items-center text-gray-800">
                    <FaFileAlt className="text-blue-600 mr-3 text-xl" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetails;
