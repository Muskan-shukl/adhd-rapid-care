import React from 'react';
import Layout from './Layout';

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
    <Layout>
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Manage Users</h1>
      </div>

      {/* Metric cards - Responsive grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6">
        <div className="bg-green-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Patients</h3>
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">
              +2.15%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">11,450</p>
        </div>

        <div className="bg-red-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Doctors</h3>
            <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full font-medium">
              -0.84%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">812</p>
        </div>

        <div className="bg-purple-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Nurses</h3>
            <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">
              +1.19%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">83</p>
        </div>
      </div>

      {/* Filter Section - Responsive */}
      <div className="space-y-6">
        <div className="py-4">
          <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0 md:space-x-4">
            {/* Filter Tabs - Responsive */}
            <div className="flex items-center space-x-1 bg-white border border-gray-200 rounded-xl p-1 shadow-sm overflow-x-auto">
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
                  className={`text-xs md:text-sm font-medium px-3 md:px-4 py-1.5 rounded-lg transition-all duration-200 whitespace-nowrap flex-shrink-0
                    ${tab.active
                      ? 'bg-blue-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-blue-600'
                    }`}
                >
                  {tab.label} <span className="text-xs font-semibold ml-1">({tab.count})</span>
                </button>
              ))}
            </div>

            {/* Search Input - Responsive */}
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

        {/* Mobile Card View - Visible on small screens */}
        <div className="block md:hidden space-y-4">
          {users.map((user, index) => (
            <div key={index} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
              <div className="flex items-start space-x-3">
                <img 
                  className="h-12 w-12 rounded-full object-cover border-2 border-gray-200 flex-shrink-0" 
                  src={user.avatar} 
                  alt={user.name} 
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-900 truncate">{user.name}</h3>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.statusColor === 'green' 
                        ? 'bg-green-100 text-green-800'
                        : user.statusColor === 'red'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        user.statusColor === 'green' 
                          ? 'bg-green-500'
                          : user.statusColor === 'red'
                            ? 'bg-red-500'
                            : 'bg-gray-500'
                      }`}></div>
                      {user.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2 break-words">{user.email}</p>
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                      user.label === 'Doctor' ? 'bg-blue-100 text-blue-800' : 
                      user.label === 'Patient' ? 'bg-gray-100 text-gray-800' :
                      user.label === 'Nurse' ? 'bg-purple-100 text-purple-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {user.label}
                    </span>
                    <div className="flex space-x-2">
                      <button className="p-2 rounded-full hover:bg-gray-100 text-gray-400">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                          <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd"/>
                        </svg>
                      </button>
                      <button className="p-2 rounded-full hover:bg-gray-100 text-gray-400">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/>
                        </svg>
                      </button>
                      <button className="p-2 rounded-full hover:bg-gray-100 text-gray-400">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 6.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 12.75a.75.75 0 110-1.5.75.75 0 010 1.5zM12 18.75a.75.75 0 110-1.5.75.75 0 010 1.5z"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{formatDateTime(user.time)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View - Hidden on small screens */}
        <div className="hidden md:block">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Last Login</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user, index) => (
                    <tr key={index} className="hover:bg-blue-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img 
                            className="h-10 w-10 rounded-full object-cover mr-3 border-2 border-gray-200 flex-shrink-0" 
                            src={user.avatar} 
                            alt={user.name} 
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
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
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="break-words max-w-xs">{user.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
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
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {formatDateTime(user.time)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Pagination - Responsive */}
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
     
    </Layout>
  );
};

export default AdminUsers; 