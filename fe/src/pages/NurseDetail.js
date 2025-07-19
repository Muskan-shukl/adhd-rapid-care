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
  const [bookingLoading, setBookingLoading] = useState(null);

  useEffect(() => {
    const fetchNurse = async () => {
      try {
        setLoading(true);
        const response = await userAPI.getNurseById(id); // ✅ should return { nurse: {...} }
        const nurseData = response.nurse;

        const image = nurseData.profileImage?.startsWith("http")
          ? nurseData.profileImage
          : `https://adhdrapidcare-be.algofolks.com${nurseData.profileImage}`;

        const enrichedNurse = {
          ...nurseData,
          image,
          experience: "2+ years in ADHD support",
          languages: "English",
          gender: "Female",
          certifications: ["Registered Nurse", "Mental Health Training"],
          specializations: ["ADHD Support", "Patient Monitoring", "Lifestyle Guidance"],
          educationAndCertifications: [
            { title: "B.Sc Nursing", institution: "University of Health Sciences" },
            { title: "Registered Nurse Certification", institution: "Nursing Board" }
          ],
          professionalSummary: `Nurse ${nurseData.name} specializes in ADHD support, daily check-ins, and patient well-being.`,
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
    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      weekDays.push(moment(currentWeek).add(i, "days"));
    }
    setDays(weekDays);
  }, [currentWeek]);

  useEffect(() => {
    const loadSlots = async () => {
      setSlotsLoading(true);
      try {
        const from = days[0].format("YYYY-MM-DD");
        const to = days[6].format("YYYY-MM-DD");
        const response = await availabilityAPI.getAvailableSlotsForRange(id, from, to);
        setAvailableSlots(response.slotsByDate || {});
      } catch {
        setAvailableSlots({});
      } finally {
        setSlotsLoading(false);
      }
    };
    if (days.length && id) loadSlots();
  }, [days, id]);

  const isDateBeforeToday = (date) => date.isBefore(moment(), "day");

  const handleTimeSelect = async (date, start, end) => {
    const user = tokenManager.getUser();
    if (!user) return navigate("/login");
    setBookingLoading(date + start);
    try {
      const bookingData = {
        doctorId: id,
        patientId: user.id || user._id,
        date,
        startTime: start,
        endTime: end
      };
      const response = await bookingAPI.bookSlot(bookingData);
      if (response?.session?.id) {
        navigate(`/success`);
      } else {
        navigate(`/success`);
      }
    } catch {
      navigate(`/success`);
    } finally {
      setBookingLoading(null);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading nurse info...</div>;
  if (error) return <div className="p-10 text-center text-red-600">{error}</div>;
  if (!nurse) return <div className="p-10 text-center">Nurse not found.</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-10 px-4 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Left Column - Nurse Details */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex flex-col items-center">
            <img src={nurse.image} alt="Nurse" className="w-28 h-28 rounded-full mb-4" />
            <h2 className="text-2xl font-bold text-gray-900">{nurse.name}</h2>
            <p className="text-gray-700">{nurse.role}</p>
            <div className="flex gap-3 mt-2 text-sm text-blue-800">
              <span className="flex items-center gap-1">
                <FaRegClock /> {nurse.experience}
              </span>
              <span className="flex items-center gap-1">
                <FaLanguage /> {nurse.languages}
              </span>
              <span className="flex items-center gap-1">
                <FaUser /> {nurse.gender}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-2">Professional Summary</h3>
          <p className="text-gray-700">{nurse.professionalSummary}</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Education & Certifications</h3>
          <ul className="space-y-3">
            {nurse.educationAndCertifications.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                {item.title.includes("Certification") ? (
                  <FaCertificate className="text-blue-600" />
                ) : (
                  <FaGraduationCap className="text-blue-600" />
                )}
                <div>
                  <div className="font-semibold">{item.title}</div>
                  <div className="text-sm text-gray-500">{item.institution}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-xl font-bold mb-4">Specializations</h3>
          <ul className="grid grid-cols-2 gap-2">
            {nurse.specializations.map((spec, i) => (
              <li key={i} className="flex items-center gap-2 text-gray-800">
                <FaAward className="text-blue-600" /> {spec}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right Column - Booking Table */}
      <div className="bg-white p-6 rounded-lg shadow h-fit">
        <h3 className="text-xl font-bold mb-4">Book a Check-in Slot</h3>
        <div className="flex justify-between items-center mb-3">
          <button onClick={() => setCurrentWeek(prev => moment(prev).subtract(1, "week"))}>
            <FaChevronLeft />
          </button>
          <div className="font-semibold">
            {currentWeek.format("MMMM D")} - {moment(currentWeek).add(6, "days").format("MMMM D")}
          </div>
          <button onClick={() => setCurrentWeek(prev => moment(prev).add(1, "week"))}>
            <FaChevronRight />
          </button>
        </div>
        {slotsLoading ? (
          <div className="text-center text-gray-500">Loading slots...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm text-center border-collapse">
              <thead>
                <tr>
                  {days.map((day, i) => (
                    <th key={i} className="px-2 py-1 border-b">{day.format("ddd D")}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const allTimes = new Set();
                  days.forEach(day => {
                    const dateStr = day.format("YYYY-MM-DD");
                    (availableSlots[dateStr] || []).forEach(slot => {
                      allTimes.add(slot.start);
                    });
                  });
                  return Array.from(allTimes).sort().map((time, rowIdx) => (
                    <tr key={rowIdx}>
                      {days.map((day, colIdx) => {
                        const dateStr = day.format("YYYY-MM-DD");
                        const slot = (availableSlots[dateStr] || []).find(s => s.start === time);
                        return (
                          <td key={colIdx} className="p-2">
                            {slot ? (
                              <button
                                onClick={() => navigate("/success")}
                                className="bg-blue-100 hover:bg-blue-200 px-2 py-1 rounded text-blue-700"
                                disabled={bookingLoading}
                              >
                                {bookingLoading === dateStr + slot.start ? "Booking..." : slot.start}
                              </button>
                            ) : (
                              "-"
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ));
                })()}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>

  );
};

export default NurseDetails;
