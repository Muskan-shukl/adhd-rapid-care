import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const AdminUsers = () => {
  const users = [
    {
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com',
      role: 'Patient',
      status: 'Active',
      statusColor: 'green',
      time: '2024-01-15 09:30 AM',
      avatar: 'https://i.pravatar.cc/150?img=1',
      label: 'Patient'
    },
    {
      name: 'Dr. Michael Chen',
      email: 'm.chen@example.com',
      role: 'Doctor',
      status: 'Active',
      statusColor: 'green',
      time: '2024-01-15 10:15 AM',
      avatar: 'https://i.pravatar.cc/150?img=2',
      label: 'Doctor'
    },
    {
      name: 'Emma Wilson',
      email: 'e.wilson@example.com',
      role: 'Nurse',
      status: 'Active',
      statusColor: 'green',
      time: '2024-01-15 08:45 AM',
      avatar: 'https://i.pravatar.cc/150?img=3',
      label: 'Nurse'
    },
    {
      name: 'James Rodriguez',
      email: 'j.rodriguez@example.com',
      role: 'Admin',
      status: 'Active',
      statusColor: 'green',
      time: '2024-01-15 11:00 AM',
      avatar: 'https://i.pravatar.cc/150?img=4',
      label: 'Admin'
    },
    {
      name: 'Lisa Thompson',
      email: 'l.thompson@example.com',
      role: 'Patient',
      status: 'Suspended',
      statusColor: 'red',
      time: '2024-01-14 02:30 PM',
      avatar: 'https://i.pravatar.cc/150?img=5',
      label: 'Patient'
    }
  ];
  function formatDateTime(datetimeStr) {
    const date = new Date(datetimeStr);
    const options = {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    };
    return date.toLocaleString('en-GB', options).replace(',', ' at');
  }
  
  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800 ">Manage Users</h1>
          </div>
          

          {/* Metric cards - now separated */}
          <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 mt-4">
            <div className="bg-green-50 border border-gray-200 rounded-lg shadow-md p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Patients</h3>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">
                  +2.15%
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900">11,450</p>
            </div>

            <div className="bg-red-50 border border-gray-200 rounded-lg shadow-md p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Doctors</h3>
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full font-medium">
                  -0.84%
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900">812</p>
            </div>

            <div className="bg-purple-50 border border-gray-200 rounded-lg shadow-md p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Nurses</h3>
                <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">
                  +1.19%
                </span>
              </div>
              <p className="text-3xl font-bold text-gray-900">83</p>
            </div>
          </div>

     

          {/* Additional Stats */}
          <div className="space-y-6 ">
            {/* User Filter Bar */}
            <div className="py-4">
              {/* Filter Tabs + Search */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                {/* Filter Tabs */}
                <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-xl px-2 py-2 shadow-sm">
                  {[
                    { label: 'All', count: 120, active: true },
                    { label: 'Patients', count: 64 },
                    { label: 'Doctors', count: 28 },
                    { label: 'Nurses', count: 20 },
                    { label: 'Admins', count: 8 },
                    { label: 'Suspended', count: 3 },
                  ].map((tab, idx) => (
                    <button
                      key={idx}
                      className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-all duration-200
            ${tab.active
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'text-gray-600 hover:text-blue-600'
                        }`}
                    >
                      {tab.label} <span className="text-xs font-semibold ml-1">({tab.count})</span>
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-64">
                  <input
                    type="text"
                    placeholder="Search by name or email"
                    className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>



           

      {/* Styled Table */}
      <div className="space-y-1">
        {/* Table Header */}
        <div className="  py-4 ">
                   <div className="grid grid-cols-12 gap-4 items-center text-xs font-medium text-gray-600 uppercase tracking-wider text-left bg-gray-100 p-4 rounded-lg">
             <div className="col-span-3 text-left">Name</div>
             <div className="col-span-2 text-left">Email</div>
             
             <div className="col-span-2 text-left">Status</div>
             <div className="col-span-3 text-left">Last Login</div>
             <div className="col-span-2 text-left">Actions</div>
           </div>
        </div>

        {/* Table Rows */}
        <div className="space-y-2">
                             {users.map((user, index) => (
                               <div
                                 key={index}
                                 className={`rounded-xl border transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50`}
                               >
                            
                                        <div className="grid grid-cols-12 gap-4 items-center px-6 py-4">
                       <div className="col-span-3">
                         <div className="flex items-center">
                           <img 
                             className="h-10 w-10 rounded-full object-cover mr-3 border-2 border-gray-200 flex-shrink-0" 
                             src={user.avatar} 
                             alt={user.name} 
                           />
                           <div className="min-w-0 flex-1">
                             <div className="font-medium text-sm text-gray-900 text-left">
                               {user.name}
                             </div>
                             {user.label && (
                               <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                 user.label === 'Doctor' ? 'bg-blue-100 text-blue-800' : 
                                 user.label === 'Patient' ? 'bg-gray-100 text-gray-800' :
                                 user.label === 'Nurse' ? 'bg-purple-100 text-purple-800' :
                                 'bg-green-100 text-green-800'
                               }`}>
                                 {user.label}
                               </span>
                             )}
                           </div>
                         </div>
                       </div>
                       <div className="col-span-2 text-sm text-gray-600 text-left">
                         <div className="break-words">{user.email}</div>
                       </div>
                       
                       <div className="col-span-2 text-left">
                         <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                           user.statusColor === 'green' 
                             ? 'bg-green-100 text-green-800'
                             : user.statusColor === 'red'
                               ? 'bg-red-100 text-red-800'
                               : 'bg-gray-100 text-gray-800'
                         }`}>
                           <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                             user.statusColor === 'green' 
                               ? 'bg-green-500'
                               : user.statusColor === 'red'
                                 ? 'bg-red-500'
                                 : 'bg-gray-500'
                           }`}></div>
                           {user.status}
                         </span>
                       </div>
                       <div className="col-span-3 text-sm text-gray-600 text-left">
                                     {formatDateTime(user.time)}
                       </div>
                       <div className="col-span-2 text-left">
                         <div className="flex items-center justify-start space-x-1">
                           <button className="p-1 rounded hover:bg-gray-100 text-gray-400">
                             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                               <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd"/>
                             </svg>
                           </button>
                           <button className="p-1 rounded hover:bg-gray-100 text-gray-400">
                             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/>
                             </svg>
                           </button>
                           <button className="p-1 rounded hover:bg-gray-100 text-gray-400">
                             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"/>
                             </svg>
                           </button>
                           <button className="p-1 rounded hover:bg-gray-100 text-gray-400">
                             <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                               <path d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z"/>
                             </svg>
                           </button>
                         </div>
                       </div>
                     </div>
                 </div>
               ))}
         </div>
       </div>

          </div>

        
          {/* Pagination */}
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
        </main>
      </div>
    </div>
  );
};

export default AdminUsers; 