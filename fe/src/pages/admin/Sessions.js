import React from 'react';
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
      {/* Sidebar */}
      <div className=" flex-shrink-0 bg-white shadow-md">
        <Sidebar />
      </div>

      {/* Main layout */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex-shrink-0 bg-white shadow-md z-10">
          <Header />
        </div>

        <main className="flex-1 overflow-y-auto bg-white p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">Sessions</h1>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <input type="text" placeholder="🔍 Search patient" className="px-3 py-2 border border-gray-300 rounded-md text-sm w-48 placeholder-gray-400" />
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
            {/* Table Section */}
            <div className="flex-1 overflow-x-auto">
              <div className="w-full">
                {/* Table Header */}
                <div className="grid grid-cols-6 gap-4 items-center text-xs bg-gray-100 font-medium text-gray-600 uppercase tracking-wider mb-4 px-4 py-3 rounded">
                  <div>Patient Name</div>
                  <div>Provider</div>
                  <div>Type</div>
                  <div>Date & Time</div>
                  <div>Status</div>
                  <div>Actions</div>
                </div>

                {/* Table Rows */}
                {sessionList.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-6 items-center border rounded-xl px-4 py-4 my-2 bg-white shadow-sm hover:bg-blue-50 transition">
                    <div className="text-sm text-gray-900 font-medium">{item.patient}</div>
                    <div className="text-sm text-gray-700">{item.provider}</div>
                    <div>
                      <span className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">{item.type}</span>
                    </div>
                    <div className="text-sm text-gray-600 ">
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
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        item.status === "Scheduled" ? "bg-blue-100 text-blue-600" :
                        item.status === "Completed" ? "bg-green-100 text-green-600" :
                        item.status === "Cancelled" ? "bg-red-100 text-red-600" :
                        "bg-gray-200 text-gray-600"}`}>{item.status}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="bg-green-500 hover:bg-green-600 text-white text-xs px-3 py-1 rounded-md">Join</button>
                      <button className="text-gray-400 hover:text-gray-600 text-xl">⋮</button>
                    </div>
                  </div>
                ))}
              </div>
               <div className="bg-white border-t border-gray-200 px-4 py-3 flex items-center justify-between">
            <div className="flex-1 flex justify-between sm:hidden">
              <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                Previous
              </button>
              <button className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">1</span> to <span className="font-medium">10</span> of{' '}
                  <span className="font-medium">97</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                    <span className="sr-only">Previous</span>
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    1
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    2
                  </button>
                  <button className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
                    3
                  </button>
                  <button className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                    <span className="sr-only">Next</span>
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </button>
                </nav>
              </div>
            </div>
          </div>
            </div>

            {/* Sidebar Cards */}
            <div className="lg:w-[350px] flex flex-col gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-lg font-semibold text-[#2C1E66] mb-6">Overview</h3>
                <div className="flex justify-between">
                  <div>
                    <p className="text-xl font-bold text-black">3</p>
                    <p className="text-xs text-gray-700">Running Project</p>
                    <p className="text-xl font-bold text-black mt-6">12</p>
                    <p className="text-xs text-gray-700">Completed Project</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-black">$1030</p>
                    <p className="text-xs text-gray-700">Have to Pay</p>
                    <p className="text-xl font-bold text-black mt-6">$6450</p>
                    <p className="text-xs text-gray-700">Total Payment</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-xl shadow-md">
                <div className="flex justify-between mb-3 items-center">
                  <h3 className="text-lg font-semibold">Inbox</h3>
                  <button className="text-xs text-blue-500 hover:underline">See All</button>
                </div>
                <ul className="space-y-4">
                  {inboxItems.map((person, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-sm">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200">
                        <img src={person.image} alt={person.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="text-gray-700 leading-tight w-full">
                        <p className="text-xs font-semibold text-gray-500">{person.time}</p>
                        <p className="font-medium text-gray-900">{person.name}</p>
                        <p className="text-xs text-gray-400 truncate w-52">{person.provider}</p>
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
