import React from 'react';
import {
  FaCalendarAlt,
  FaClock,
  FaCheck,
  FaTimes,
  FaEllipsisV,
  FaExclamation,
} from 'react-icons/fa';

const sessions = [
  {
    id: 1,
    name: 'Sarah Wilson',
    patientId: '#12345',
    date: 'July 17, 2025',
    time: '10:30 AM',
    duration: '30 min',
    status: 'scheduled',
    assessment: 'pending',
    mode: 'Zoom',
  },
  {
    id: 2,
    name: 'Michael Brown',
    patientId: '#12346',
    date: 'July 17, 2025',
    time: '2:00 PM',
    duration: '45 min',
    status: 'completed',
    assessment: 'complete',
    mode: 'In-Person',
  },
  {
    id: 3,
    name: 'Emily Davis',
    patientId: '#12347',
    date: 'July 16, 2025',
    time: '3:30 PM',
    duration: '30 min',
    status: 'missed',
    assessment: 'pending',
    mode: 'Zoom',
  },
];

const StatusPill = ({ status }) => {
  const map = {
    scheduled: {
      icon: <FaCheck className="text-white text-xs" />,
      bg: 'bg-blue-500',
      text: 'Scheduled',
    },
    completed: {
      icon: <FaCheck className="text-white text-xs" />,
      bg: 'bg-gray-500',
      text: 'Completed',
    },
    missed: {
      icon: <FaTimes className="text-white text-xs" />,
      bg: 'bg-red-500',
      text: 'Missed',
    },
  };
  const { icon, bg, text } = map[status];
  return (
    <span className="flex items-center gap-1 text-sm font-medium text-gray-800">
      <span className={`rounded-full p-1 ${bg}`}>{icon}</span>
      {text}
    </span>
  );
};

const AssessmentPill = ({ status }) => {
  if (status === 'pending') {
    return (
      <span className="flex items-center gap-1 text-sm font-medium text-gray-800">
        <span className="rounded-full p-1 bg-yellow-500">
          <FaExclamation className="text-white text-xs" />
        </span>
        Assessment Pending
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 text-sm font-medium text-gray-800">
      <span className="rounded-full p-1 bg-blue-500">
        <FaCheck className="text-white text-xs" />
      </span>
      Assessment Complete
    </span>
  );
};

const Sessions = () => {
  return (
    <div className=" min-h-screen ">
      {/* Search Field */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Sessions</h1>
        <p className="text-gray-600 mt-2">
          Track your session history, progress, and upcoming appointments in one place.
        </p>
      </div>
      <div className="mb-4">
        {/* <div className="relative">
        <input
          type="text"
          placeholder="Search by name or email"
          className="w-60 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div> */}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between mb-6">
        <div className="inline-flex items-center gap-2 p-1 border border-gray-300 rounded-md bg-white">
  <button className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm font-medium shadow-sm">
    Today
  </button>
  <button className="text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-100">
    This Week
  </button>
  <button className="text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-100">
    This Month
  </button>
  <button className="text-gray-700 px-3 py-1 rounded-full text-sm hover:bg-gray-100">
    Custom Range
  </button>
</div>

        <div className="flex items-center gap-2">
             <div className="relative">
        <input
          type="text"
          placeholder="Search by name or email"
          className="w-60 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>
        <div className="flex flex-wrap gap-4">
  <select className="border border-gray-300  px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
    <option value="">All Status</option>
    <option value="active">Active</option>
    <option value="expiring">Expiring</option>
    <option value="expired">Expired</option>
  </select>

  <select className="border border-gray-300  px-3 py-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
    <option value="upcoming">Sort by: Upcoming</option>
    <option value="recent">Sort by: Recent</option>
    <option value="name">Sort by: Name</option>
  </select>
</div>

        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sessions.map((session) => (
          <div key={session.id} className="bg-white p-4 rounded-xl shadow-sm border">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {/* Image */}
                <img
                  src="/images/signup2.jfif"
                  alt="Avatar"
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-sm text-gray-800">{session.name}</h4>
                  <p className="text-xs text-gray-500">{session.patientId}</p>
                </div>
              </div>

              {/* Mode Badge */}
              <span
                className={`text-xs px-2 py-0.5 rounded ${
                  session.mode === 'Zoom'
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-200 text-gray-700'
                }`}
              >
                {session.mode}
              </span>
            </div>

            {/* Combined Date, Time, Duration */}
            <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
              <div className="flex items-center gap-1">
                <FaCalendarAlt className="text-gray-400" />
                <span>{session.date}</span>
              </div>
              <div className="flex items-center gap-1">
                <FaClock className="text-gray-400" />
                <span>{session.time}</span>
              </div>
              <span className="px-2 py-0.5 bg-gray-200 rounded text-gray-600 text-xs">
                {session.duration}
              </span>
            </div>

            <div className="flex justify-between items-center text-sm mb-3">
              <StatusPill status={session.status} />
              <AssessmentPill status={session.assessment} />
            </div>

            <div className="flex items-center gap-2">
              {session.status === 'scheduled' ? (
                <>
                  <button className="bg-blue-500 text-white text-sm px-4 py-2 rounded-md w-full">
                    Join Zoom
                  </button>
                  <button className="bg-white border border-gray-200 text-gray-700 text-sm px-4 py-2 rounded-md w-full">
                    View Details
                  </button>
                </>
              ) : (
                <button className="bg-white text-gray-700 border border-gray-200 text-sm px-4 py-2 rounded-md w-full">
                  View Details
                </button>
              )}
              <button className="border border-gray-200 px-2 py-2 rounded-md">
                <FaEllipsisV className="text-gray-400 text-sm" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
 <div className="flex flex-wrap justify-between items-center mt-6 gap-4">
  {/* Left Text */}
  <p className="text-sm text-gray-500">Showing 1–3 of 12 sessions</p>

  {/* Pagination Navigation */}
  <nav className="inline-flex rounded-md shadow-sm">
    <button
      className="inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm text-gray-500 hover:bg-gray-50"
    >
      <span className="sr-only">Previous</span>
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </button>

    <button className="px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
      1
    </button>
    <button className="px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
      2
    </button>
    <button className="px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50">
      3
    </button>

    <button
      className="inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm text-gray-500 hover:bg-gray-50"
    >
      <span className="sr-only">Next</span>
      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
        <path
          fillRule="evenodd"
          d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </button>
  </nav>
</div>


    </div>
  );
};

export default Sessions;
