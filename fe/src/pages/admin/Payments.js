import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const AdminPayments = () => {
  const payments = [
    {
      date: '2023-12-15 14:30',
      patient: {
        name: 'Sarah Johnson',
        email: 'sarah.j@example.com',
        avatar: 'https://i.pravatar.cc/150?img=1'
      },
      paymentType: 'Assessment',
      amount: 'AUD $299',
      method: 'Stripe',
      status: 'Completed',
      statusColor: 'green',
      invoice: 'View'
    },
    {
      date: '2023-12-15 13:15',
      patient: {
        name: 'Michael Chen',
        email: 'm.chen@example.com',
        avatar: 'https://i.pravatar.cc/150?img=2'
      },
      paymentType: 'Subscription',
      amount: 'AUD $149',
      method: 'Afterpay',
      status: 'Pending',
      statusColor: 'yellow',
      invoice: 'View'
    },
    {
      date: '2023-12-15 11:45',
      patient: {
        name: 'Emma Wilson',
        email: 'e.wilson@example.com',
        avatar: 'https://i.pravatar.cc/150?img=3'
      },
      paymentType: 'Consultation',
      amount: 'AUD $199',
      method: 'Stripe',
      status: 'Failed',
      statusColor: 'red',
      invoice: 'View'
    },
    {
      date: '2023-12-15 10:30',
      patient: {
        name: 'John Davis',
        email: 'j.davis@example.com',
        avatar: 'https://i.pravatar.cc/150?img=4'
      },
      paymentType: 'Follow-up',
      amount: 'AUD $99',
      method: 'Stripe',
      status: 'Refunded',
      statusColor: 'orange',
      invoice: 'View'
    },
    {
      date: '2023-12-15 09:00',
      patient: {
        name: 'Lisa Anderson',
        email: 'l.anderson@example.com',
        avatar: 'https://i.pravatar.cc/150?img=5'
      },
      paymentType: 'Assessment',
      amount: 'AUD $299',
      method: 'Stripe',
      status: 'Completed',
      statusColor: 'green',
      invoice: 'View'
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

  const getPaymentTypeColor = (type) => {
    switch (type) {
      case 'Assessment': return 'bg-blue-100 text-blue-800';
      case 'Subscription': return 'bg-purple-100 text-purple-800';
      case 'Consultation': return 'bg-green-100 text-green-800';
      case 'Follow-up': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white p-6 ">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">Manage Payments</h1>
          </div>

          {/* Metric cards */}
          <div className="col-span-1 lg:col-span-2 grid grid-cols-1 md:grid-cols-4 gap-6 mb-6 mt-4">
            <div className="bg-green-50 border border-gray-200 rounded-lg shadow-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Total Revenue</h3>
                <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">+7.14%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">$24,589.00</p>
            </div>

            <div className="bg-blue-50 border border-gray-200 rounded-lg shadow-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Total Transactions</h3>
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full font-medium">+8.7%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">342</p>
            </div>

            <div className="bg-red-50 border border-gray-200 rounded-lg shadow-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Failed Payments</h3>
                <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded-full font-medium">+4.35%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">12</p>
            </div>

            <div className="bg-purple-50 border border-gray-200 rounded-lg shadow-lg p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium text-gray-600">Refunds</h3>
                <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">-2.1%</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">8</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="space-y-6">
            {/* Payment Filter Bar */}
            <div className="py-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                {/* Search */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Search</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search by name or email"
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

                {/* Status Dropdown */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Status</label>
                  <select className="w-full text-sm border border-gray-200 rounded-lg py-2 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>All Status</option>
                    <option>Completed</option>
                    <option>Pending</option>
                    <option>Failed</option>
                    <option>Refunded</option>
                  </select>
                </div>

                {/* Payment Type Dropdown */}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Payment Type</label>
                  <select className="w-full text-sm border border-gray-200 rounded-lg py-2 px-4 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>All Types</option>
                    <option>Assessment</option>
                    <option>Subscription</option>
                    <option>Consultation</option>
                    <option>Follow-up</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Styled Table */}
            <div className="space-y-1">
              {/* Table Header */}
              <div className=" py-4">
                <div className="grid grid-cols-12 gap-4 items-center text-xs font-medium text-gray-600 uppercase tracking-wider text-left bg-gray-100 p-4 rounded-lg">
           
                  <div className="col-span-2 text-left">Patient</div>
                  <div className="col-span-2 text-left">Payment Type</div>
                  <div className="col-span-1 text-left">Amount</div>
                  <div className="col-span-1 text-left">Method</div>
                  <div className="col-span-2 text-left">Status</div>
                  <div className="col-span-2 text-left">Date</div>
                  <div className="col-span-1 text-left">Invoice</div>
                  <div className="col-span-1 text-left">Actions</div>
                </div>
              </div>

              {/* Table Rows */}
              <div className="space-y-2">
                {payments.map((payment, index) => (
                  <div
                    key={index}
                    className={`rounded-xl border transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md bg-white border-gray-200 hover:border-blue-300 hover:bg-blue-50`}
                  >
                    <div className="grid grid-cols-12 gap-4 items-center px-6 py-4">
                     
                      <div className="col-span-2">
                        <div className="flex items-center">
                          <img 
                            className="h-10 w-10 rounded-full object-cover mr-3 border-2 border-gray-200 flex-shrink-0" 
                            src={payment.patient.avatar} 
                            alt={payment.patient.name} 
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-sm text-gray-900 text-left">
                              {payment.patient.name}
                            </div>
                            <div className="text-xs text-gray-500 text-left break-words">
                              {payment.patient.email}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-span-2 text-left">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getPaymentTypeColor(payment.paymentType)}`}>
                          {payment.paymentType}
                        </span>
                      </div>
                      <div className="col-span-1 text-sm font-semibold text-gray-900 text-left">
                        {payment.amount}
                      </div>
                      <div className="col-span-1 text-sm text-gray-600 text-left">
                        {payment.method}
                      </div>
                      <div className="col-span-2 text-left">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${payment.statusColor === 'green'
                            ? 'bg-green-100 text-green-800'
                            : payment.statusColor === 'yellow'
                              ? 'bg-yellow-100 text-yellow-800'
                              : payment.statusColor === 'red'
                                ? 'bg-red-100 text-red-800'
                              : payment.statusColor === 'purple'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-purple-100 text-purple-800'
                          }`}>

                          <div className={`w-1.5 h-1.5 rounded-full mr-2 ${payment.statusColor === 'green'
                              ? 'bg-green-500'
                              : payment.statusColor === 'yellow'
                                ? 'bg-yellow-500'
                                : payment.statusColor === 'red'
                                  ? 'bg-red-500'
                                  : payment.statusColor === 'purple'
                                    ? 'bg-orange-500'
                                    : 'bg-purple-500'
                            }`}>
</div>
                          {payment.status}
                        </span>
                      </div>
                      <div className="col-span-2 text-sm text-gray-600 text-left">
                        {formatDateTime(payment.date)}
                      </div>
                      <div className="col-span-1 text-left">
                        <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                          {payment.invoice}
                        </button>
                      </div>
                      <div className="col-span-1 text-left">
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
                  Showing <span className="font-medium">1</span> to <span className="font-medium">5</span> of{' '}
                  <span className="font-medium">342</span> results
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

export default AdminPayments; 