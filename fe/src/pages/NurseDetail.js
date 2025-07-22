import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { availabilityAPI, bookingAPI } from "../services/api";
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
  const [days, setDays] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(moment().startOf("week"));
  const [availableSlots, setAvailableSlots] = useState({});
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(null);

  useEffect(() => {
    const weekStart = currentWeek;
    const weekDays = [];
    for (let i = 0; i <= 6; i++) {
      weekDays.push(moment(weekStart).add(i, "days"));
    }
    setDays(weekDays);
  }, [currentWeek]);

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

  const isDateBeforeToday = (date) => date.isBefore(moment(), "day");

  const buildWeekSlotsGrid = (days, slotsByDate) => {
    const allTimes = new Set();
    const filteredSlotsByDate = {};
    days.forEach(day => {
      const dateStr = day.format('YYYY-MM-DD');
      if (!isDateBeforeToday(day)) {
        filteredSlotsByDate[dateStr] = slotsByDate[dateStr] || [];
        (slotsByDate[dateStr] || []).forEach(slot => {
          allTimes.add(slot.start);
        });
      } else {
        filteredSlotsByDate[dateStr] = [];
      }
    });
    const sortedTimes = Array.from(allTimes).sort((a, b) =>
      moment(a, 'HH:mm').diff(moment(b, 'HH:mm'))
    );
    return { sortedTimes, slotsByDate: filteredSlotsByDate };
  };

  const handleTimeSelect = async (date, start, end) => {
    if (isDateBeforeToday(moment(date))) return;
    const user = tokenManager.getUser();
    if (!user) return navigate('/login');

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
        durationMinutes: 10 // Changed from 30 to 10 minutes
      };
      const response = await bookingAPI.bookSlot(bookingData);
      setBookingLoading(null);
      if (response?.session?.id) {
        const updatedSlots = { ...availableSlots };
        updatedSlots[date] = updatedSlots[date].filter(slot => slot.start !== start);
        setAvailableSlots(updatedSlots);
        navigate(`/success?session_id=${response.session.id}`);
      } else {
        alert('Booking failed: Invalid response from server');
      }
    } catch (err) {
      console.error(err);
      setBookingLoading(null);
      alert('Booking failed. Please try again.');
    }
  };

  const { sortedTimes, slotsByDate: weekSlots } = buildWeekSlotsGrid(days, availableSlots);

  return (
    <div className="bg-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Book a Session</h2>

          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handlePrevWeek}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50"
              disabled={days[0]?.isSame(moment(), 'day')}
            >
              <FaChevronLeft className="text-gray-600" />
            </button>
            <span className="text-gray-600 font-medium">
              {days[0]?.format("MMM D")} - {days[6]?.format("MMM D, YYYY")}
            </span>
            <button
              onClick={handleNextWeek}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50"
            >
              <FaChevronRight className="text-gray-600" />
            </button>
          </div>

          {slotsLoading ? (
            <SlotsSkeleton />
          ) : slotsError ? (
            <div className="text-center text-red-600 py-4">{slotsError}</div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr>
                    {days.map((day) => (
                      <th key={day.format("YYYY-MM-DD")} className="px-2 py-2 text-center text-gray-800">
                        <div className="text-sm font-medium">{day.format("ddd")}</div>
                        <div className="text-lg font-semibold">{day.format("D")}</div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sortedTimes.map((time) => (
                    <tr key={time}>
                      {days.map((day) => {
                        const dateStr = day.format("YYYY-MM-DD");
                        const isPast = isDateBeforeToday(day);
                        const slots = weekSlots[dateStr] || [];
                        const slot = slots.find((s) => s.start === time);
                        const isLoading = bookingLoading === dateStr + time;
                        return (
                          <td key={dateStr} className="px-2 py-2 text-center">
                            {!isPast && slot && (
                              <button
                                onClick={() => handleTimeSelect(dateStr, slot.start, slot.end)}
                                disabled={isLoading}
                                className={`w-full py-1 px-2 text-sm rounded ${isLoading
                                    ? "bg-gray-100 text-gray-400"
                                    : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                                  }`}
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
  );
};

export default NurseDetails;
