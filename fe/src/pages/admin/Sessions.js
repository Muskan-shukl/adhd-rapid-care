import React from 'react';
import Layout from './Layout';
import Sidebar from './Sidebar';
import Header from './Header';

const Session = () => {
  const sessionList = [
    {
      datetime: "2024-01-15T09:30:00",
      patient: "Sarah Johnson",
      provider: "Dr. Michael Chen (Psychiatrist)",
      type: "Initial",
      status: "Scheduled",
    },
    {
      datetime: "2024-01-15T10:15:00",
      patient: "Robert Williams",
      provider: "Dr. Emily Parker (Nurse)",
      type: "Follow-Up",
      status: "Completed",
    },
    {
      datetime: "2024-01-15T08:45:00",
      patient: "Maria Garcia",
      provider: "Dr. James Wilson",
      type: "Med Review",
      status: "Cancelled",
    },
    {
      datetime: "2024-01-15T11:00:00",
      patient: "David Brown",
      provider: "Dr. Sarah Lee",
      type: "Initial",
      status: "No-show",
    },
    {
      datetime: "2024-01-15T08:45:00",
      patient: "Maria Garcia",
      provider: "Dr. James Wilson",
      type: "Med Review",
      status: "Cancelled",
    },
    {
      datetime: "2024-01-15T09:30:00",
      patient: "Sarah Johnson",
      provider: "Dr. Michael Chen (Psychiatrist)",
      type: "Initial",
      status: "Scheduled",
    },
  ];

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
    {
      time: "4:30 PM",
      name: "Maria Garcia",
      provider: "Dr. James Wilson",
      image: "/images/Akriti Mehta.png",
    },
    {
      time: "5:00 PM",
      name: "David Brown",
      provider: "Dr. Sarah Lee",
      image: "/images/Akriti Mehta.png",
    },
  ];

  return (
    <div className="flex h-screen">
      <div className="flex-shrink-0 bg-white shadow-md">
        <Sidebar />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-shrink-0 bg-white shadow-md z-10">
          <Header />
        </div>

        <main className="flex-1 overflow-y-auto bg-white p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">Sessions</h1>
          </div>

          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative w-48">
              <input
                type="text"
                placeholder="Search patient"
                className="pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm w-full placeholder-gray-400"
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

            <input type="date" className="px-3 py-2 border border-gray-300 rounded-md text-sm w-40 text-gray-600" />
            <input type="date" className="px-3 py-2 border border-gray-300 rounded-md text-sm w-40 text-gray-600" />
            <select className="px-3 py-2 border border-gray-300 rounded-md text-sm w-32 text-gray-600">
              <option>Status</option>
              <option>Scheduled</option>
              <option>Completed</option>
              <option>Cancelled</option>
              <option>No-show</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-md text-sm w-32 text-gray-600">
              <option>Session</option>
              <option>Initial</option>
              <option>Follow-Up</option>
              <option>Med Review</option>
            </select>
            <select className="px-3 py-2 border border-gray-300 rounded-md text-sm w-40 text-gray-600">
              <option>Select Provider</option>
              <option>Dr. Michael Chen</option>
              <option>Dr. Emily Parker</option>
              <option>Dr. James Wilson</option>
            </select>
          </div>

          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 overflow-x-auto">
              <div className="w-full">
                <div className="hidden md:grid grid-cols-6 gap-4 items-center text-xs bg-gray-100 font-medium text-gray-600 uppercase tracking-wider mb-4 px-4 py-3 rounded">
                  <div>Patient Name</div>
                  <div>Provider</div>
                  <div>Type</div>
                  <div>Date & Time</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>

                {sessionList.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 md:grid-cols-6 gap-y-2 md:gap-y-0 items-start border rounded-xl px-4 py-4 my-2 bg-white shadow-sm hover:bg-blue-50 transition border-gray-200 hover:border-blue-300"
                  >
                    <div className="text-sm text-gray-900 font-medium break-words">
                      <span className="md:hidden font-semibold text-xs text-gray-500 block mb-1">Patient Name</span>
                      {item.patient}
                    </div>
                    <div className="text-sm text-gray-700">
                      <span className="md:hidden font-semibold text-xs text-gray-500 block mb-1">Provider</span>
                      {item.provider}
                    </div>
                    <div>
                      <span className="md:hidden font-semibold text-xs text-gray-500 block mb-1">Type</span>
                      <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">{item.type}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <span className="md:hidden font-semibold text-xs text-gray-500 block mb-1">Date & Time</span>
                      {new Date(item.datetime).toLocaleString("en-GB", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      }).replace(",", " at")}
                    </div>
                    <div>
                      <span className="md:hidden font-semibold text-xs text-gray-500 block mb-1">Status</span>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          item.status === "Scheduled"
                            ? "bg-blue-100 text-blue-600"
                            : item.status === "Completed"
                            ? "bg-green-100 text-green-600"
                            : item.status === "Cancelled"
                            ? "bg-red-100 text-red-600"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1 rounded-md">Join</button>
                      <button className="text-gray-400 hover:text-gray-600 text-xl">⋮</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:w-[350px] flex flex-col gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold text-[#2C1E66] mb-6">Overview</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-lg p-4 shadow-sm">
                    <p className="text-xl font-bold text-black">3</p>
                    <p className="text-xs text-gray-700">Ongoing</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4 shadow-sm">
                    <p className="text-xl font-bold text-black">12</p>
                    <p className="text-xs text-gray-700">Pending</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 shadow-sm">
                    <p className="text-xl font-bold text-black">1030</p>
                    <p className="text-xs text-gray-700">Cancelled</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 shadow-sm">
                    <p className="text-xl font-bold text-black">450</p>
                    <p className="text-xs text-gray-700">Missed</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-md">
                <div className="flex justify-between mb-3 items-center">
                  <h3 className="text-lg font-semibold">Today Schedule</h3>
                  <button className="text-xs text-blue-500 hover:underline">See All</button>
                </div>
                <ul className="space-y-4">
                  {inboxItems.map((person, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                        <img src={person.image} alt={person.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex justify-between items-center w-full ">
                        <div className="text-gray-700 leading-tight flex-1 min-w-0">
                          <p className="font-medium text-gray-900 ">{person.name}</p>
                          <p className="text-xs text-gray-400 ">{person.provider}</p>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 whitespace-nowrap">{person.time}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Session;