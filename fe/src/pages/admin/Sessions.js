import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { userAPI, sessionAPI } from "../../services/api";

// Skeleton Loader Component
const TableSkeleton = () => (
  <div className="w-full">
    <div className="hidden md:grid grid-cols-6 gap-4 items-center text-xs bg-gray-100 font-medium text-gray-600 uppercase tracking-wider mb-4 px-4 py-4 rounded-lg">
      <div>Patient Name</div>
      <div>Provider</div>
      <div>Type</div>
      <div>Date & Time</div>
      <div>Status</div>
      <div>Actions</div>
    </div>
    {[...Array(5)].map((_, idx) => (
      <div
        key={idx}
        className="grid grid-cols-1 md:grid-cols-6 gap-y-2 md:gap-y-0 items-center border rounded-xl px-4 py-4 my-2 bg-white shadow-sm border-gray-200"
      >
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        <div className="h-6 bg-gray-200 rounded w-20 animate-pulse"></div>
        <div className="flex items-center space-x-3">
          <div className="h-6 bg-gray-200 rounded w-12 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-4 animate-pulse"></div>
        </div>
      </div>
    ))}
  </div>
);

const Session = () => {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const response = await userAPI.getDoctorsList(1, 100);
        setDoctors(response.doctors || []);
      } catch (error) {
        console.error("Error fetching doctors:", error);
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoadingSessions(true);
        const response = await sessionAPI.getAdminSessions();
        if (response.success) setSessions(response.data.sessions);
      } catch (error) {
        console.error("Error fetching sessions:", error);
      } finally {
        setLoadingSessions(false);
      }
    };
    fetchSessions();
  }, []);

  const inboxItems = [
    {
      time: "3:30 PM",
      name: "Sarah Johnson",
      provider: "Dr. Michael Chen",
      image: "/images/Akriti Mehta.png",
    },
    {
      time: "4:00 PM",
      name: "Robert Williams",
      provider: "Dr. Emily Parker",
      image: "/images/Akriti Mehta.png",
    },
  ];

  return (
    <div className="min-h-screen">
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Sessions
        </h1>
        <p className="text-gray-600 mt-2">
          Track your session history, progress, and upcoming appointments in one
          place.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[200px] max-w-[250px]">
          <input
            type="text"
            placeholder="Search patient"
            className="pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm w-full placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <svg
            className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Date Range */}
        <div className="flex-1 min-w-[200px] max-w-[250px]">
            <div className="relative max-w-[250px] w-full">
          <DatePicker
            selectsRange
            startDate={startDate}
            endDate={endDate}
            onChange={(update) => setDateRange(update)}
            placeholderText="Select date range"
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            isClearable
            dateFormat="MMM dd, yyyy"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>

        </div>

        {/* Status */}
        <div className="relative flex-1 min-w-[120px] max-w-[160px]">
          <select className="appearance-none w-full px-3 py-2 border bg-white border-gray-300 rounded-md text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Status</option>
            <option>Scheduled</option>
            <option>Completed</option>
            <option>Cancelled</option>
            <option>No-show</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg
              className="w-4 h-4 text-black"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Session Type */}
        <div className="relative flex-1 min-w-[120px] max-w-[160px]">
          <select className="appearance-none w-full px-3 py-2 border bg-white border-gray-300 rounded-md text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option>Session</option>
            <option>Initial</option>
            <option>Follow-Up</option>
            <option>Med Review</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg
              className="w-4 h-4 text-black"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        {/* Provider */}
        <div className="relative flex-1 min-w-[160px] max-w-[200px]">
          <select
            className="appearance-none w-full px-3 py-2 border bg-white border-gray-300 rounded-md text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            disabled={loadingDoctors}
          >
            <option value="">
              {loadingDoctors ? "Loading providers..." : "Select Provider"}
            </option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg
              className="w-4 h-4 text-black"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Session Table */}
        <div className="flex-1 overflow-x-auto">
          {loadingSessions ? (
            <TableSkeleton />
          ) : (
            <div className="w-full">
              <div className="hidden md:grid grid-cols-6 gap-4 items-center text-xs bg-gray-100 font-medium text-gray-600 uppercase tracking-wider mb-4 px-4 py-4 rounded-lg">
                <div>Patient Name</div>
                <div>Provider</div>
                <div>Type</div>
                <div>Date & Time</div>
                <div>Status</div>
                <div>Actions</div>
              </div>

              {sessions.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 md:grid-cols-6 gap-y-2 md:gap-y-0 items-center border rounded-xl px-4 py-4 my-2 bg-white shadow-sm hover:bg-blue-50 transition border-gray-200 hover:border-blue-300"
                >
                  <div className="flex items-center space-x-2">
                    <img
                      src={item.patient.profileImage}
                      alt={item.patient.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-sm text-gray-900 font-medium">
                      {item.patient.name}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <img
                      src={item.doctor.profileImage}
                      alt={item.doctor.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="text-sm text-gray-700">
                      {item.doctor.name}
                    </span>
                  </div>

                  <div>
                    <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                      {item.type}
                    </span>
                  </div>

                  <div className="text-sm text-gray-600">
                    {new Date(item.createdAt)
                      .toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })
                      .replace(",", " at")}
                  </div>

                  <div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        item.status.toLowerCase() === "scheduled"
                          ? "bg-blue-100 text-blue-600"
                          : item.status.toLowerCase() === "completed"
                          ? "bg-green-100 text-green-600"
                          : item.status.toLowerCase() === "cancelled"
                          ? "bg-red-100 text-red-600"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="flex items-center pl-4 space-x-3">
                    <button className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1 rounded-md">
                      Join
                    </button>
                    <button className="text-gray-400 hover:text-gray-600 text-xl">
                      ⋮
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-1/4 flex flex-col gap-8 text-[15px]">
          {/* Overview */}
          <div className="bg-white p-8 rounded-xl shadow-md w-full">
            <h3 className="text-lg font-semibold text-[#2C1E66] mb-6">
              Overview
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-green-50 rounded-lg p-6 shadow-md">
                <p className="text-xl font-bold">3</p>
                <p className="text-xs text-gray-700">Ongoing</p>
              </div>
              <div className="bg-red-50 rounded-lg p-6 shadow-md">
                <p className="text-xl font-bold">12</p>
                <p className="text-xs text-gray-700">Pending</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-6 shadow-md">
                <p className="text-xl font-bold">1030</p>
                <p className="text-xs text-gray-700">Cancelled</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-6 shadow-md">
                <p className="text-xl font-bold">450</p>
                <p className="text-xs text-gray-700">Missed</p>
              </div>
            </div>
          </div>

          {/* Today Schedule */}
          <div className="bg-white p-5 rounded-xl shadow-md w-full">
            <div className="flex justify-between mb-3 items-center ">
              <h3 className="text-lg font-semibold">Today Schedule</h3>
              <button className="text-xs text-blue-500 hover:underline">
                See All
              </button>
            </div>
            <ul className="space-y-4">
              {inboxItems.map((person, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                    <img
                      src={person.image}
                      alt={person.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex justify-between items-center w-full">
                    <div className="text-gray-700 leading-tight flex-1 min-w-0">
                      <p className="font-medium text-gray-900">{person.name}</p>
                      <p className="text-xs text-gray-400">{person.provider}</p>
                    </div>
                    <p className="text-xs font-semibold text-gray-500 whitespace-nowrap">
                      {person.time}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Session;