import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Layout from './Layout';
   // Adjust path as needed

const Reports = () => {
  const [reportType, setReportType] = useState('Users Report');
  const [exportFormat, setExportFormat] = useState('CSV');

  const recentReports = [
    {
      name: 'Payments_Report_June2025.pdf',
      type: 'Payments',
      date: '2025-06-15 14:30',
      status: 'Ready',
    },
    {
      name: 'Users_Report_June2025.csv',
      type: 'Users',
      date: '2025-06-15 13:15',
      status: 'Processing',
    },
    {
      name: 'Revenue_Summary_June2025.pdf',
      type: 'Revenue',
      date: '2025-06-15 12:00',
      status: 'Failed',
    },
  ];

  const getStatusStyle = (status) => {
    if (status === 'Ready') return 'text-green-600 bg-green-100';
    if (status === 'Processing') return 'text-yellow-700 bg-yellow-100';
    if (status === 'Failed') return 'text-red-600 bg-red-100';
  };

  return (
    <Layout>
    <div className="flex h-screen">
      {/* Sidebar */}
      
        <Sidebar />
    
      {/* Main layout */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 bg-white shadow-md z-10">
          <Header />
        </div>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-white p-6">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800">Download Reports</h1>
          
          </div>

          {/* Form */}
    <div className="bg-white rounded-xl shadow p-6 mb-10">
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
    {/* Report Type */}
    <div>
      <label className="text-sm font-medium">Select Report Type</label>
      <select
        value={reportType}
        onChange={(e) => setReportType(e.target.value)}
        className="w-full border mt-1 px-3 py-2 rounded-lg"
      >
        <option>Users Report</option>
        <option>Payments Report</option>
        <option>Revenue Report</option>
      </select>
    </div>

    {/* Date Range */}
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="w-full">
        <label className="text-sm font-medium">Start Date</label>
        <input type="date" className="w-full border mt-1 px-3 py-2 rounded-lg" />
      </div>
      <div className="w-full">
        <label className="text-sm font-medium">End Date</label>
        <input type="date" className="w-full border mt-1 px-3 py-2 rounded-lg" />
      </div>
    </div>

    {/* User Role */}
    <div>
      <label className="text-sm font-medium">User Role (Optional)</label>
      <select className="w-full border mt-1 px-3 py-2 rounded-lg">
        <option>All Roles</option>
        <option>Admin</option>
        <option>Editor</option>
      </select>
    </div>

    {/* Export Format */}
    <div>
      <label className="text-sm font-medium">Export Format</label>
      <select
        value={exportFormat}
        onChange={(e) => setExportFormat(e.target.value)}
        className="w-full border mt-1 px-3 py-2 rounded-lg"
      >
        <option>CSV</option>
        <option>PDF</option>
      </select>
    </div>
  </div>

  {/* Button */}
  <button className="mt-4 bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 w-full sm:w-auto">
    Generate Report
  </button>
</div>


   
<div className="w-full">
  <h2 className="text-xl font-semibold mb-4">Recent Reports</h2>

  {/* Mobile version (stacked cards) */}
  <div className="md:hidden space-y-4">
    {recentReports.map((report, idx) => (
      <div
        key={idx}
        className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 space-y-2"
      >
        <div className="text-sm font-medium text-gray-800">
          <span className="block text-xs text-gray-500">Report Name:</span>
          {report.name}
        </div>
        <div className="text-sm text-gray-600">
          <span className="block text-xs text-gray-500">Type:</span>
          {report.type}
        </div>
        <div className="text-sm text-gray-600">
          <span className="block text-xs text-gray-500">Date Generated:</span>
          {report.date}
        </div>
        <div>
          <span className="block text-xs text-gray-500">Status:</span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium inline-block ${getStatusStyle(report.status)}`}
          >
            {report.status}
          </span>
        </div>
        <div>
          <button className="text-blue-600 border border-blue-500 px-4 py-1 text-sm rounded hover:bg-blue-50">
            Download
          </button>
        </div>
      </div>
    ))}
  </div>

  {/* Desktop/tablet version */}
  <div className="hidden md:block overflow-x-auto">
    <div className="min-w-[768px]">
      {/* Header */}
      <div className="grid grid-cols-5 gap-4 items-center text-xs bg-gray-100 font-medium text-gray-600 uppercase tracking-wider mb-2 px-4 py-2 rounded">
        <div>Report Name</div>
        <div>Type</div>
        <div>Date Generated</div>
        <div>Status</div>
        <div>Download</div>
      </div>

      {/* Rows */}
      <div className="space-y-2">
        {recentReports.map((report, idx) => (
          <div
            key={idx}
            className="grid grid-cols-5 gap-4 items-center bg-white border rounded-xl px-4 py-3 shadow-sm hover:bg-blue-50 transition border-gray-200 hover:border-blue-300"
          >
            <div className="text-sm text-gray-800 font-medium truncate">{report.name}</div>
            <div className="text-sm text-gray-600">{report.type}</div>
            <div className="text-sm text-gray-600">{report.date}</div>
            <div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(report.status)}`}
              >
                {report.status}
              </span>
            </div>
            <div>
              <button className="text-blue-600 border border-blue-500 px-4 py-1 text-sm rounded hover:bg-blue-50 whitespace-nowrap">
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
</div>

        </main>
      </div>
    </div>
     </Layout>
  );
};

export default Reports;
