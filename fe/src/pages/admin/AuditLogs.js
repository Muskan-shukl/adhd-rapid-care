import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const AdminAuditLogs = () => {
  const auditLogs = [
    {
      dateTime: '2024-06-10 16:32',
      user: {
        name: 'Dr. Sarah Wilson',
        email: 'sarah.wilson@example.com',
        avatar: 'https://i.pravatar.cc/150?img=1'
      },
      action: 'LOGIN_SUCCESS',
      actionColor: 'green',
      resourceType: 'session',
      resourceId: 'sess_28h9wh25634',
      ipAddress: '192.168.1.14',
      deviceInfo: 'Chrome on Windows',
      details: 'View'
    },
    {
      dateTime: '2024-06-10 14:18',
      user: {
        name: 'John Smith',
        email: 'john.smith@healthcare.com',
        avatar: 'https://i.pravatar.cc/150?img=2'
      },
      action: 'PRESCRIPTION_DELETE',
      actionColor: 'red',
      resourceType: 'prescription',
      resourceId: 'presc_232409789',
      ipAddress: '192.168.1.55',
      deviceInfo: 'Firefox on Windows',
      details: 'View'
    },
    {
      dateTime: '2024-06-10 16:25',
      user: {
        name: 'Emma Davis',
        email: 'emma.davis@healthcare.com',
        avatar: 'https://i.pravatar.cc/150?img=3'
      },
      action: 'VIEW_RECORD',
      actionColor: 'blue',
      resourceType: 'assessment',
      resourceId: 'asses_123456789',
      ipAddress: '192.168.1.36',
      deviceInfo: 'Safari on iOS',
      details: 'View'
    },
    {
      dateTime: '2024-06-09 12:45',
      user: {
        name: 'Dr. Michael Chen',
        email: 'm.chen@healthcare.com',
        avatar: 'https://i.pravatar.cc/150?img=4'
      },
      action: 'PATIENT_UPDATE',
      actionColor: 'orange',
      resourceType: 'patient',
      resourceId: 'pat_987654321',
      ipAddress: '192.168.1.22',
      deviceInfo: 'Chrome on macOS',
      details: 'View'
    },
    {
      dateTime: '2024-06-09 09:30',
      user: {
        name: 'Lisa Anderson',
        email: 'l.anderson@healthcare.com',
        avatar: 'https://i.pravatar.cc/150?img=5'
      },
      action: 'DATA_EXPORT',
      actionColor: 'purple',
      resourceType: 'report',
      resourceId: 'rep_445566778',
      ipAddress: '192.168.1.88',
      deviceInfo: 'Chrome on Windows',
      details: 'View'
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

  const getActionColor = (color) => {
    switch (color) {
      case 'green': return 'bg-green-100 text-green-800';
      case 'red': return 'bg-red-100 text-red-800';
      case 'blue': return 'bg-blue-100 text-blue-800';
      case 'orange': return 'bg-orange-100 text-orange-800';
      case 'purple': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">Audit Logs</h1>
         
          </div>

         

          {/* Additional Stats */}
          <div className="space-y-6">
            {/* Filter Bar */}
            <div className="py-4">
              

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Search */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by user, email, or IP"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date Range</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Select date range"
                      className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Action Type Dropdown */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Action Type</label>
                  <select className="w-full text-sm border border-gray-200 rounded-lg py-2 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>All Actions</option>
                    <option>LOGIN_SUCCESS</option>
                    <option>LOGIN_FAILED</option>
                    <option>VIEW_RECORD</option>
                    <option>UPDATE_RECORD</option>
                    <option>DELETE_RECORD</option>
                    <option>DATA_EXPORT</option>
                  </select>
                </div>

                {/* Resource Type Dropdown */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Resource Type</label>
                  <select className="w-full text-sm border border-gray-200 rounded-lg py-2 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>All Types</option>
                    <option>session</option>
                    <option>patient</option>
                    <option>prescription</option>
                    <option>assessment</option>
                    <option>report</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Styled Table */}
            <div className="space-y-1">
              {/* Table Header */}
              <div className="py-4">
                <div className="grid grid-cols-12 gap-4 items-center text-xs font-medium text-gray-600 uppercase tracking-wider text-left bg-gray-100 p-4 rounded-lg">
                  <div className="col-span-2 text-left">User</div>
                  <div className="col-span-2 text-left">Action</div>
                  <div className="col-span-1 text-left">Resource Type</div>
                  <div className="col-span-2 text-left">Date</div>
                  <div className="col-span-2 text-left">Resource ID</div>
                  <div className="col-span-2 text-left">IP Address</div>
                  <div className="col-span-1 text-left">Details</div>
                </div>
              </div>

              {/* Table Rows */}
              <div className="space-y-2">
                {auditLogs.map((log, index) => (
                  <div
                    key={index}
                    className={`rounded-xl border transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50`}
                  >
                    <div className="grid grid-cols-12 gap-4 items-center px-6 py-4">
                      <div className="col-span-2">
                        <div className="flex items-center">
                          <img 
                            className="h-10 w-10 rounded-full object-cover mr-3 border-2 border-gray-200 flex-shrink-0" 
                            src={log.user.avatar} 
                            alt={log.user.name} 
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm text-gray-900 text-left">
                              {log.user.name}
                            </div>
                            <div className="text-xs text-gray-500 text-left break-words">
                              {log.user.email}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-span-2 text-left">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getActionColor(log.actionColor)}`}>
                          {log.action}
                        </span>
                      </div>
                      <div className="col-span-1 text-sm text-gray-600 text-left">
                        {log.resourceType}
                      </div>
                      <div className="col-span-2 text-sm text-gray-600 text-left">
                        {formatDateTime(log.dateTime)}
                      </div>
                      <div className="col-span-2 text-sm text-gray-600 font-mono text-left break-words">
                        {log.resourceId}
                      </div>
                      <div className="col-span-2 text-left">
                        <div className="text-sm text-gray-600 break-words">{log.ipAddress}</div>
                        <div className="text-xs text-gray-500 break-words">{log.deviceInfo}</div>
                      </div>
                      <div className="col-span-1 text-left">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          {log.details}
                        </button>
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
                  Showing <span className="font-medium">1</span> to <span className="font-medium">5</span> of{' '}
                  <span className="font-medium">234</span> results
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

export default AdminAuditLogs; 