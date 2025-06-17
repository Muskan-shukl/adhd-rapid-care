import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

const AdminDashboard = () => {
  // Main Chart data
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
    datasets: [
      {
        label: 'Patient Registrations',
        data: [2000, 2200, 2500, 2300, 2800, 3100, 3400, 3600, 3800],
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
      {
        label: 'Therapy Sessions',
        data: [1800, 1900, 2100, 2000, 2300, 2500, 2700, 2900, 3000],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
      {
        label: 'Monthly Revenue ($)',
        data: [1600, 1700, 1900, 1800, 2100, 2300, 2500, 2700, 2800],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  // Weekly Performance Chart (Right Side)
  const weeklyData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Sessions',
        data: [12, 19, 15, 22, 18, 25, 20],
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#8b5cf6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  // Performance Metrics Bar Chart
  const performanceData = {
    labels: ['Patients', 'Appointments', 'Therapists', 'Satisfaction'],
    datasets: [
      {
        label: 'Current',
        data: [127, 23, 15, 95],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(249, 115, 22, 0.8)',
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
        ],
        borderColor: [
          '#22c55e',
          '#f97316',
          '#3b82f6',
          '#10b981',
        ],
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  // Doughnut Chart for Session Types
  const sessionTypeData = {
    labels: ['Individual Therapy', 'Group Sessions', 'Consultations', 'Follow-ups'],
    datasets: [
      {
        data: [45, 25, 20, 10],
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#ef4444',
        ],
        borderColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#ef4444',
        ],
        borderWidth: 2,
      },
    ],
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // We'll use custom legend
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        intersect: false,
        mode: 'index',
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(241, 245, 249, 0.7)',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
            weight: 500,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(241, 245, 249, 0.7)',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 11,
            weight: 500,
          },
          callback: function(value) {
            return value >= 1000 ? (value / 1000) + 'K' : value;
          },
        },
        beginAtZero: true,
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
    elements: {
      point: {
        hoverRadius: 8,
      },
    },
  };

  // Weekly chart options (smaller)
  const weeklyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        cornerRadius: 6,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 10,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(241, 245, 249, 0.5)',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 10,
          },
          maxTicksLimit: 5,
        },
        beginAtZero: true,
      },
    },
  };

  // Performance Bar Chart Options
  const performanceOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        cornerRadius: 6,
        callbacks: {
          label: function(context) {
            const label = context.dataset.label || '';
            const value = context.parsed.y;
            if (context.dataIndex === 3) { // Satisfaction
              return `${label}: ${value}%`;
            }
            return `${label}: ${value}`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 10,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(241, 245, 249, 0.5)',
          drawBorder: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            size: 10,
          },
          maxTicksLimit: 5,
        },
        beginAtZero: true,
      },
    },
  };

  // Doughnut chart options
  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        cornerRadius: 6,
      },
    },
    cutout: '60%',
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Component */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header Component */}
        <Header />

        {/* Dashboard Content */}
        <main className="flex-1 p-8 bg-gray-50">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-800 text-center">Admin Dashboard</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Left Side - Cards */}
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  {
                    iconBg: "bg-green-100",
                    iconColor: "text-green-600",
                    iconPath: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
                    value: "2,847",
                    label: "Total Patients"
                  },
                  {
                    iconBg: "bg-blue-100",
                    iconColor: "text-blue-600",
                    iconPath: "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z",
                    value: "124",
                    label: "Sessions Today"
                  },
                  {
                    iconBg: "bg-purple-100",
                    iconColor: "text-purple-600",
                    iconPath: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
                    value: "1,436",
                    label: "Active Subscriptions"
                  },
                  {
                    iconBg: "bg-yellow-100",
                    iconColor: "text-yellow-600",
                    iconPath: "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z",
                    value: "$45,892",
                    label: "Monthly Revenue"
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`w-6 h-6 ${item.iconBg} rounded-lg flex items-center justify-center mb-2`}>
                          <svg className={`w-4 h-4 ${item.iconColor}`} fill="currentColor" viewBox="0 0 24 24">
                            <path d={item.iconPath} />
                          </svg>
                        </div>
                        <p className="text-xl font-bold text-gray-900">{item.value}</p>
                        <p className="text-sm text-gray-500 mt-0.5">{item.label}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

             
            </div>

            {/* Right Side - Charts */}
            <div className="space-y-6">
             

              {/* Weekly Sessions Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Weekly Sessions</h3>
                  <span className="text-sm text-purple-600 font-medium">This Week</span>
                </div>
                <div className="h-40">
                  <Line data={weeklyData} options={weeklyOptions} />
                </div>
              </div>

              
               
            </div>
          </div>

          {/* Full Width Analytics Chart */}
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Platform Analytics Overview</h2>
                <p className="text-sm text-gray-500 mt-1">Patient registrations, sessions, and revenue trends</p>
              </div>
              <div className="flex items-center space-x-4">
                <select className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white shadow-sm">
                  <option>Last 30 days</option>
                  <option>Last 3 months</option>
                  <option>Last year</option>
                </select>
              </div>
            </div>

            {/* Chart Container */}
            <div className="h-48 relative bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
              <Line data={chartData} options={chartOptions} />
            </div>

            {/* Legend with modern styling */}
            <div className="flex items-center justify-center space-x-8 mt-6">
              <div className="flex items-center space-x-3 bg-blue-50 px-4 py-2 rounded-lg">
                <div className="w-3 h-3 bg-blue-500 rounded-full shadow-sm"></div>
                <span className="text-sm font-medium text-blue-700">Patient Registrations</span>
              </div>
              <div className="flex items-center space-x-3 bg-green-50 px-4 py-2 rounded-lg">
                <div className="w-3 h-3 bg-green-500 rounded-full shadow-sm"></div>
                <span className="text-sm font-medium text-green-700">Therapy Sessions</span>
              </div>
              <div className="flex items-center space-x-3 bg-yellow-50 px-4 py-2 rounded-lg">
                <div className="w-3 h-3 bg-yellow-500 rounded-full shadow-sm"></div>
                <span className="text-sm font-medium text-yellow-700">Monthly Revenue ($)</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-6">
            {/* Recent Sessions */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
              <div className="p-4 border-b border-gray-300 bg-gray-50">
                <h3 className="text-lg font-semibold">Recent Sessions</h3>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-15</td>
                    <td className="px-6 py-4">Sarah Johnson</td>
                    <td className="px-6 py-4">Video</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Completed</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-15</td>
                    <td className="px-6 py-4">Mike Smith</td>
                    <td className="px-6 py-4">Audio</td>
                    <td className="px-6 py-4"><span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs">In Progress</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-14</td>
                    <td className="px-6 py-4">Emma Davis</td>
                    <td className="px-6 py-4">Video</td>
                    <td className="px-6 py-4"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Scheduled</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-14</td>
                    <td className="px-6 py-4">John Wilson</td>
                    <td className="px-6 py-4">Audio</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Completed</span></td>
                  </tr>
                  <tr className="hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-13</td>
                    <td className="px-6 py-4">Lisa Brown</td>
                    <td className="px-6 py-4">Video</td>
                    <td className="px-6 py-4"><span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">Cancelled</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Recent Payments */}
            <div className="bg-white rounded-xl shadow-LG overflow-hidden border border-gray-200">
              <div className="p-4 border-b border-gray-300 bg-gray-50">
                <h3 className="text-lg font-semibold">Recent Payments</h3>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-100 text-gray-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Patient</th>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-15</td>
                    <td className="px-6 py-4">Sarah Johnson</td>
                    <td className="px-6 py-4">$150</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-15</td>
                    <td className="px-6 py-4">Mike Smith</td>
                    <td className="px-6 py-4">$120</td>
                    <td className="px-6 py-4"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Pending</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-14</td>
                    <td className="px-6 py-4">Emma Davis</td>
                    <td className="px-6 py-4">$180</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-14</td>
                    <td className="px-6 py-4">John Wilson</td>
                    <td className="px-6 py-4">$150</td>
                    <td className="px-6 py-4"><span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">Failed</span></td>
                  </tr>
                  <tr className="hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">2024-01-13</td>
                    <td className="px-6 py-4">Lisa Brown</td>
                    <td className="px-6 py-4">$120</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
