import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import {
  FaRegClock,
  FaLanguage,
  FaUser,
  FaAward,
  FaFileAlt,
  FaGraduationCap,
  FaCertificate,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight
} from "react-icons/fa";
import { userAPI, availabilityAPI, bookingAPI } from "../services/api";
import { tokenManager } from "../services/tokenManager";

function SlotsSkeleton() {
  return (
    <div className="max-h-96 overflow-y-auto animate-pulse">
      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            {[...Array(7)].map((_, i) => (
              <th key={i} className="px-2 py-2 text-center">
                <div className="h-4 bg-gray-200 rounded w-8 mx-auto mb-1"></div>
                <div className="h-5 bg-gray-200 rounded w-6 mx-auto"></div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...Array(5)].map((_, rowIdx) => (
            <tr key={rowIdx}>
              {[...Array(7)].map((_, colIdx) => (
                <td key={colIdx} className="px-2 py-2 text-center">
                  <div className="h-6 bg-gray-200 rounded w-full"></div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const NurseDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [nurse, setNurse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [days, setDays] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(moment().startOf("week"));
  const [availableSlots, setAvailableSlots] = useState({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(null);

  useEffect(() => {
    const fetchNurse = async () => {
      try {
        setLoading(true);
        const response = await userAPI.getNurseById(id);
        const nurseData = response.nurse;

        // Handle profile image URL
        const image = nurseData.profileImage
          ? (nurseData.profileImage.startsWith('http')
              ? nurseData.profileImage
              : `${process.env.REACT_APP_API_URL || 'https://adhdrapidcare-be.algofolks.com'}${nurseData.profileImage}`)
          : "https://cdn-icons-png.flaticon.com/512/149/149071.png";

        const enrichedNurse = {
          ...nurseData,
          image,
          experience: nurseData.about?.experience || "2+ years in ADHD support",
          languages: nurseData.about?.languages || "English",
          gender: nurseData.about?.gender || "Female",
          certifications: ["Registered Nurse", "Mental Health Training"],
          specializations: ["ADHD Support", "Patient Monitoring", "Lifestyle Guidance"],
          educationAndCertifications: [
            { title: "B.Sc Nursing", institution: "University of Health Sciences" },
            { title: "Registered Nurse Certification", institution: "Nursing Board" }
          ],
          professionalSummary: nurseData.about?.professionalSummary || `Nurse ${nurseData.name} specializes in ADHD support, daily check-ins, and patient well-being.`,
        };

        setNurse(enrichedNurse);
      } catch (err) {
        console.error("❌ Error loading nurse:", err);
        setError("Failed to load nurse details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchNurse();
  }, [id]);

  useEffect(() => {
    const weekStart = currentWeek;
    const weekDays = [];
    for (let i = 0; i <= 6; i++) {
      weekDays.push(moment(weekStart).add(i, "days"));
    }
    setDays(weekDays);
  }, [currentWeek]);

  // Fetch all week slots at once
  useEffect(() => {
    const fetchWeekSlots = async () => {
      setSlotsLoading(true);
      setSlotsError(null);
      setAvailableSlots({});
      try {
        if (days.length && id) {
          const dateFrom = days[0].format("YYYY-MM-DD");
          const dateTo = days[6].format("YYYY-MM-DD");
          const response = await availabilityAPI.getAvailableSlotsForRange(id, dateFrom, dateTo);
          setAvailableSlots(response.slotsByDate || {});
        }
      } catch (err) {
        setSlotsError("Failed to fetch available slots. Please try again.");
      } finally {
        setSlotsLoading(false);
      }
    };
    fetchWeekSlots();
  }, [days, id]);

  const handlePrevWeek = () => {
    setCurrentWeek(currentWeek.clone().subtract(1, "week"));
  };

  const handleNextWeek = () => {
    setCurrentWeek(currentWeek.clone().add(1, "week"));
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  // Helper function to check if date is before today
  const isDateBeforeToday = (date) => {
    return date.isBefore(moment(), "day");
  };

  // Build a week grid of all slots
  const buildWeekSlotsGrid = (days, slotsByDate) => {
    const allTimes = new Set();
    const filteredSlotsByDate = {};
    
    days.forEach(day => {
      const dateStr = day.format('YYYY-MM-DD');
      const isPastDate = isDateBeforeToday(day);
      
      if (!isPastDate) {
        // Only include slots for future dates
        filteredSlotsByDate[dateStr] = slotsByDate[dateStr] || [];
        (slotsByDate[dateStr] || []).forEach(slot => {
          allTimes.add(slot.start);
        });
      } else {
        // For past dates, set empty array
        filteredSlotsByDate[dateStr] = [];
      }
    });
    
    const sortedTimes = Array.from(allTimes).sort((a, b) => {
      const aStart = moment(a, 'HH:mm');
      const bStart = moment(b, 'HH:mm');
      return aStart.diff(bStart);
    });
    
    return { sortedTimes, slotsByDate: filteredSlotsByDate };
  };

  const handleTimeSelect = async (date, start, end) => {
    // Additional safety check to prevent booking past dates
    const selectedDate = moment(date);
    if (isDateBeforeToday(selectedDate)) {
      alert('Cannot book appointments for past dates.');
      return;
    }
    
    const user = tokenManager.getUser();
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setBookingLoading(date + start);
      const bookingData = {
        nurseId: id,
        patientId: user.id || user._id,
        date,
        startTime: start,
        endTime: end,
        sessionType: 'monthly_checkin',
        sessionMode: 'video',
        durationMinutes: 30
      };

      console.log('Attempting to book nurse session:', bookingData);
      const response = await bookingAPI.bookSlot(bookingData);
      console.log('Booking response:', response);

      setBookingLoading(null);

      if (response?.session?.id) {
        // Update the UI to remove the booked slot
        const updatedSlots = { ...availableSlots };
        if (updatedSlots[date]) {
          updatedSlots[date] = updatedSlots[date].filter(slot => slot.start !== start);
          setAvailableSlots(updatedSlots);
        }

        // Store session ID in URL params and navigate
        const sessionId = response.session.id.toString();
        console.log('Navigating to success page with session ID:', sessionId);
        navigate(`/success?session_id=${sessionId}`);
      } else {
        console.error('Invalid booking response - missing session ID:', response);
        alert('Booking failed: Invalid response from server');
      }
    } catch (err) {
      console.error('Booking error:', err);
      setBookingLoading(null);
      const errorMessage = err.response?.data?.error || 'Booking failed. Please try again.';
      console.error('Error message:', errorMessage);
      alert(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left: Nurse Details Skeleton */}
            <div className="w-full max-w-lg space-y-8 max-h-screen overflow-y-auto scrollbar-hide">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <div className="mb-4">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200">
                    <div className="w-5 h-5 bg-gray-200 rounded-full"></div>
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <div className="h-28 w-28 rounded-full bg-gray-200 animate-pulse mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded animate-pulse mb-2 w-40"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-32 mb-2"></div>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-sm">
                    <div className="h-6 bg-blue-100 rounded-full animate-pulse w-32"></div>
                    <div className="h-6 bg-blue-100 rounded-full animate-pulse w-24"></div>
                    <div className="h-6 bg-blue-100 rounded-full animate-pulse w-20"></div>
                  </div>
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

  if (!nurse) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Nurse not found.</p>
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

  const { sortedTimes, slotsByDate: weekSlots } = buildWeekSlotsGrid(days, availableSlots);

  return (
    <div className="bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left: Nurse Details */}
          <div className="w-full max-w-lg space-y-8 max-h-screen overflow-y-auto scrollbar-hide">
            {/* Nurse Info */}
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
              <div className="flex flex-col items-center">
                <img
                  className="h-28 w-28 rounded-full mb-4"
                  src={nurse.image}
                  alt={nurse.name}
                />
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center">
                  {nurse.name}
                </h1>
                <p className="text-gray-700 mt-1 text-center">
                  {nurse.role === "nurse" ? "Registered Nurse" : "Healthcare Professional"}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-sm text-gray-800">
                  <span className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    <FaRegClock className="mr-2" />
                    {nurse.experience}
                  </span>
                  <span className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    <FaLanguage className="mr-2" />
                    {nurse.languages}
                  </span>
                  <span className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    <FaUser className="mr-2" />
                    {nurse.gender}
                  </span>
                </div>
              </div>
            </div>

            {/* Professional Summary */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Professional Summary</h3>
                <p className="mt-2 text-gray-600">
                  {nurse.professionalSummary}
                </p>
              </div>
            </div>

            {/* Education & Certifications */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div>
                <h3 className="text-xl font-bold text-gray-900">Education & Certifications</h3>
                <ul className="mt-4 space-y-4">
                  {nurse.educationAndCertifications.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <div className="flex-shrink-0 pt-1">
                        {item.title.includes("Certification") ? (
                          <FaCertificate className="text-blue-600 text-2xl" />
                        ) : (
                          <FaGraduationCap className="text-blue-600 text-2xl" />
                        )}
                      </div>
                      <div className="ml-4">
                        <p className="font-semibold text-gray-800">{item.title}</p>
                        <p className="text-gray-600">{item.institution}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Specializations */}
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Specializations</h3>
                <div className="space-y-3">
                  {nurse.specializations.map((spec, idx) => (
                    <div key={idx} className="flex items-center">
                      <FaAward className="text-blue-600 mr-2" />
                      <span className="text-gray-800">{spec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Availability Calendar */}
          <div className="w-full lg:max-w-2xl">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Book a Session</h2>

              {/* Week Navigation */}
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={handlePrevWeek}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                  disabled={days[0]?.isSame(moment(), 'day')}
                >
                  <FaChevronLeft className="text-gray-600" />
                </button>
                <span className="text-gray-600 font-medium">
                  {days[0]?.format("MMM D")} - {days[6]?.format("MMM D, YYYY")}
                </span>
                <button
                  onClick={handleNextWeek}
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <FaChevronRight className="text-gray-600" />
                </button>
              </div>

              {/* Calendar Grid */}
              {slotsLoading ? (
                <SlotsSkeleton />
              ) : slotsError ? (
                <div className="text-center text-red-600 py-4">{slotsError}</div>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr>
                        {days.map((day) => {
                          const isToday = day.isSame(moment(), "day");
                          const isPast = day.isBefore(moment(), "day");
                          return (
                            <th
                              key={day.format("YYYY-MM-DD")}
                              className={`px-2 py-2 text-center ${
                                isToday
                                  ? "text-blue-600"
                                  : isPast
                                  ? "text-gray-400"
                                  : "text-gray-800"
                              }`}
                            >
                              <div className="text-sm font-medium">
                                {day.format("ddd")}
                              </div>
                              <div
                                className={`text-lg font-semibold ${
                                  isToday ? "text-blue-600" : ""
                                }`}
                              >
                                {day.format("D")}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedTimes.map((time) => (
                        <tr key={time}>
                          {days.map((day) => {
                            const dateStr = day.format("YYYY-MM-DD");
                            const isPast = day.isBefore(moment(), "day");
                            const slots = weekSlots[dateStr] || [];
                            const slot = slots.find((s) => s.start === time);
                            const isLoading = bookingLoading === dateStr + time;

                            return (
                              <td key={dateStr} className="px-2 py-2 text-center">
                                {!isPast && slot && (
                                  <button
                                    onClick={() =>
                                      handleTimeSelect(dateStr, slot.start, slot.end)
                                    }
                                    disabled={isLoading}
                                    className={`w-full py-1 px-2 text-sm rounded ${
                                      isLoading
                                        ? "bg-gray-100 text-gray-400"
                                        : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                    } transition-colors`}
                                  >
                                    {isLoading ? "Booking..." : time}
                                  </button>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseDetails;
