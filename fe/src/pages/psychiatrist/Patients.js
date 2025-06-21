import React from 'react';


const patients = [
  {
    id: '12345',
    name: 'Sarah Wilson',
    email: 'sarah.w@email.com',
    lastSession: 'June 18, 2023',
    assessment: 'Completed',
    status: 'Active',
    image: 'https://i.pravatar.cc/150?img=10',
  },
  {
    id: '12346',
    name: 'Michael Chen',
    email: 'm.chen@email.com',
    lastSession: 'June 15, 2023',
    assessment: 'In Progress',
    status: 'Active',
    image: 'https://i.pravatar.cc/150?img=11',
  },
  {
    id: '12347',
    name: 'Emma Thompson',
    email: 'emma.t@email.com',
    lastSession: 'June 10, 2023',
    assessment: 'Not Started',
    status: 'Inactive',
    image: 'https://i.pravatar.cc/150?img=12',
  },
  {
    id: '12348',
    name: 'James Rodriguez',
    email: 'j.rodriguez@email.com',
    lastSession: 'June 8, 2023',
    assessment: 'Completed',
    status: 'Active',
    image: 'https://i.pravatar.cc/150?img=13',
  },
  {
    id: '12349',
    name: 'Lisa Wang',
    email: 'l.wang@email.com',
    lastSession: 'June 5, 2023',
    assessment: 'In Progress',
    status: 'Active',
    image: 'https://i.pravatar.cc/150?img=14',
  },
  {
    id: '12350',
    name: 'David Kim',
    email: 'd.kim@email.com',
    lastSession: 'June 1, 2023',
    assessment: 'Not Started',
    status: 'Inactive',
    image: 'https://i.pravatar.cc/150?img=15',
  },
];
const dotColors = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-yellow-500',
  'bg-indigo-500',
  'bg-gray-500',
];
const Patients = () => {
  return (
  
    <div className=" bg-white min-h-screen ">
        <h2 className="text-2xl font-semibold text-gray-900">My Patients</h2>
       <p className="text-gray-600 mt-2">
  Manage and track your current patients here.
</p>
      <div className="flex items-center justify-between mb-8">
        
      </div>

      {/* Filters */}
<div className="flex flex-wrap justify-between items-center gap-3 mb-6">
  {/* Left side controls */}
  <div className="flex flex-wrap items-center gap-3">
    {/* Search Input */}
    <div>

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
    </div>

    {/* Status Dropdown */}
    <div>

     <div className="relative inline-block w-40">
  <select className="appearance-none w-full border border-gray-300 bg-white rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
    <option>Status: All</option>
    <option>Active</option>
    <option>Inactive</option>
  </select>

  {/* Custom dropdown icon */}
  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-black">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>

    </div>

    {/* Sort Dropdown */}
    <div>

    <div className="relative inline-block w-48">
  <select className="appearance-none w-full border border-gray-300 bg-white rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500">
    <option>Short by: Last Session</option>
    <option>Name</option>
  </select>
  
  {/* Custom dropdown icon */}
  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-black">
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
</div>
</div>
  </div>

  {/* Right side button */}
  <div className="mt-6 sm:mt-0">
    <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium">
      Add New Patient
    </button>
  </div>
</div>



      {/* Patient Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {patients.map((patient,index) => (
          <div key={patient.id} className="border border-gray-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <img src={patient.image} alt={patient.name} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <p className="font-semibold text-sm text-gray-900">{patient.name}</p>
                <p className="text-xs text-gray-500">#{patient.id}</p>
              </div>
              <span
                className={`ml-auto text-xs font-medium ${
                  patient.status === 'Active'
                    ? 'text-blue-600'
                    : 'text-gray-400'
                }`}
              >
                ● {patient.status}
              </span>
            </div>
            <p className="text-sm text-gray-600 mb-1">{patient.email}</p>
            <p className="text-sm text-gray-500 mb-1">
              Last Session: {patient.lastSession}
            </p>
            <div className="flex items-center gap-2 mb-4">
              <span className={`w-2 h-2 rounded-full ${dotColors[index % dotColors.length]}`}></span>
              <p className="text-sm text-gray-500">
                Assessment: {patient.assessment}
              </p>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 border border-blue-500 text-blue-600 text-sm font-medium py-1.5 rounded-md hover:bg-blue-50">
                View Profile
              </button>
              <button className="flex-1 bg-blue-500 text-white text-sm font-medium py-1.5 rounded-md hover:bg-blue-600">
                Schedule
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-8 text-sm text-gray-500">
        <p>Showing 1–6 of 28 patients</p>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 rounded-md border text-gray-600 hover:bg-gray-100">1</button>
          <button className="w-8 h-8 rounded-md border hover:bg-gray-100">2</button>
          <button className="w-8 h-8 rounded-md border hover:bg-gray-100">3</button>
          <span>…</span>
          <button className="w-8 h-8 rounded-md border hover:bg-gray-100">10</button>
        </div>
      </div>
    </div>
 
  );
};

export default Patients;
