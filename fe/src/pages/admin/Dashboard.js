import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Layout from './Layout';
import { authAPI } from '../../services/api';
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
  // State for popups
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [showNurseModal, setShowNurseModal] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [formData, setFormData] = useState({
    name:'',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    timezone: 'Australia/Sydney'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Handle form input changes
  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle form submission
  const handleSubmit = async (e, role) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match!');
      return;
    }

    if (formData.password.length < 6) {
      setMessage('Password must be at least 6 characters long!');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await authAPI.register(
        formData.name,
        formData.email,
        formData.password,
        role,
        formData.timezone
      );
      
      setMessage(`${role === 'psychiatrist' ? 'Doctor' : 'Nurse'} added successfully!`);
      
      // Reset form
      setFormData({
        name:'',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        timezone: 'Australia/Sydney'
      });

      // Close modal after 2 seconds
      setTimeout(() => {
        setShowDoctorModal(false);
        setShowNurseModal(false);
        setMessage('');
      }, 2000);

    } catch (error) {
      setMessage(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

 
  return (
      <>
    <div className={`${showDoctorModal || showNurseModal ? 'filter blur-sm' : ''} transition-all duration-300`}>
      <Layout>
      {/* Dashboard Content */}
          {/* Page Title */}
          <div className="mb-6 md:mb-8">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Admin Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back! Here's an overview of your ADHD care platform.</p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
            {/* Left Side - Cards */}
            <div className="space-y-6">
              {/* Stats Cards - Responsive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    iconBg: "bg-green-100",
                    iconColor: "text-green-600",
                    cardBg: "bg-green-50",
                    iconPath:
                      "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
                    value: "2,847",
                    label: "Total Patients",
                  },
                  {
                    iconBg: "bg-blue-100",
                    iconColor: "text-blue-600",
                    cardBg: "bg-blue-50",
                    iconPath:
                      "M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z",
                    value: "124",
                    label: "Sessions Today",
                  },
                  {
                    iconBg: "bg-purple-100",
                    iconColor: "text-purple-600",
                    cardBg: "bg-purple-50",
                    iconPath:
                      "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z",
                    value: "1,436",
                    label: "Active Subscriptions",
                  },
                  {
                    iconBg: "bg-yellow-100",
                    iconColor: "text-yellow-600",
                    cardBg: "bg-yellow-50",
                    iconPath:
                      "M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z",
                    value: "$45,892",
                    label: "Monthly Revenue",
                  },
                ].map((item, index) => (
                  <div key={index} className={`rounded-2xl p-4 shadow-md border border-gray-200 ${item.cardBg}`}
>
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
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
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

          {/* Performance Overview Dashboard - Responsive */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
            {/* Main Performance Card */}
            <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Performance Overview</h2>
                  <p className="text-gray-500 mt-1">Today's key metrics and insights</p>
                </div>
                <div className="bg-gray-100 rounded-xl p-3">
                  <svg className="w-8 h-8 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/>
                  </svg>
                </div>
              </div>

              {/* Live Stats Grid - Responsive */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-gray-600">Live Sessions</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">24</p>
                  <p className="text-xs text-gray-500">+12% vs yesterday</p>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Queue</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">8</p>
                  <p className="text-xs text-gray-500">Waiting patients</p>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Completed</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">156</p>
                  <p className="text-xs text-gray-500">Today</p>
                </div>
                
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Revenue</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">$12.4K</p>
                  <p className="text-xs text-gray-500">Today's total</p>
                </div>
              </div>

              {/* Progress Indicators */}
              <div className="mt-6 space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Daily Target</span>
                    <span className="text-sm font-medium text-gray-900">78%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-1000" style={{width: '78%'}}></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-600">Patient Satisfaction</span>
                    <span className="text-sm font-medium text-gray-900">94%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-yellow-400 to-orange-500 h-2 rounded-full transition-all duration-1000" style={{width: '94%'}}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Widgets */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center space-x-2 shadow-lg">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
                    </svg>
                    <span>New Session</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowDoctorModal(true)}
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white p-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center space-x-2 shadow-lg">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                    </svg>
                    <span>Add Doctor</span>
                  </button>
                  
                  <button 
                    onClick={() => setShowNurseModal(true)}
                  className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white p-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-[1.02] flex items-center justify-center space-x-2 shadow-lg">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z" />
                  </svg>
                    <span>Add Nurse</span>
                  </button>
                  
                 
                </div>
              </div>

              {/* System Status */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">System Status</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-gray-700">All Systems</span>
                    </div>
                    <span className="text-sm font-medium text-green-600">Operational</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">Database</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600">99.9% Uptime</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm text-gray-700">Maintenance</span>
                    </div>
                    <span className="text-sm font-medium text-yellow-600">Scheduled 2AM</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Recent Activities - Responsive */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 py-4 md:py-6">
            {/* Recent Sessions */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
              <div className="p-4 border-b border-gray-300 bg-gray-50">
                <h3 className="text-lg font-semibold">Recent Sessions</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {[
                  { date: '15 January 2024 ', name: 'Sarah Johnson', type: 'Consultation', status: 'Completed', avatar: 'https://i.pravatar.cc/40?img=11', color: 'green' },
                  { date: '15 January 2024 ', name: 'Mike Smith', type: 'Telehealth', status: 'In Progress', avatar: 'https://i.pravatar.cc/40?img=12', color: 'blue' },
                  { date: '15 January 2024 ', name: 'Emma Davis', type: 'Physical Exam', status: 'Scheduled', avatar: 'https://i.pravatar.cc/40?img=13', color: 'yellow' },
                  { date: '15 January 2024 ', name: 'John Wilson', type: 'Follow-up', status: 'Completed', avatar: 'https://i.pravatar.cc/40?img=14', color: 'green' },
                  { date: '15 January 2024 ', name: 'Lisa Brown', type: 'Routine Check', status: 'Cancelled', avatar: 'https://i.pravatar.cc/40?img=15', color: 'red' },
                ]
.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-6 py-4 hover:bg-blue-50">
                    <div className="flex items-center gap-4">
                      <img src={item.avatar} alt={item.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <p className="font-medium text-gray-800">{item.name}</p>
                        <p className="text-sm text-gray-500">{item.type}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500 mb-1">{item.date}</p>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium bg-${item.color}-100 text-${item.color}-700`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
              <div className="p-4 border-b border-gray-300 bg-gray-50">
                <h3 className="text-lg font-semibold">Recent Payments</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-full">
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
                    <td className="px-6 py-4 font-medium text-gray-900">15 January 2024 </td>
                    <td className="px-6 py-4">Sarah Johnson</td>
                    <td className="px-6 py-4">$150</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">15 January 2024 </td>
                    <td className="px-6 py-4">Mike Smith</td>
                    <td className="px-6 py-4">$120</td>
                    <td className="px-6 py-4"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">Pending</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">15 January 2024 </td>
                    <td className="px-6 py-4">Emma Davis</td>
                    <td className="px-6 py-4">$180</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                  <tr className="border-b hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">15 January 2024 </td>
                    <td className="px-6 py-4">John Wilson</td>
                    <td className="px-6 py-4">$150</td>
                    <td className="px-6 py-4"><span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs">Failed</span></td>
                  </tr>
                  <tr className="hover:bg-blue-50">
                    <td className="px-6 py-4 font-medium text-gray-900">15 January 2024 </td>
                    <td className="px-6 py-4">Lisa Brown</td>
                    <td className="px-6 py-4">$120</td>
                    <td className="px-6 py-4"><span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">Paid</span></td>
                  </tr>
                </tbody>
              </table>
              </div>
            </div>
          </div>
  </Layout>
  </div>
          {/* Add Doctor Modal */}
        {showDoctorModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Add New Doctor</h2>
                <button
                  onClick={() => {
                    setShowDoctorModal(false);
                    setMessage('');
                    setFormData({
                      email: '',
                      password: '',
                      confirmPassword: '',
                      role: '',
                      timezone: 'Australia/Sydney'
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Form */}
            <form onSubmit={(e) => handleSubmit(e, 'psychiatrist')} className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Enter Name <span className="text-red-500">*</span></label>
                <input
                  type="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter name"
                />
              </div>
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter email address"
                  />
                </div>

                {/* Password + Confirm Password */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Confirm password"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value="Psychiatrist"
                    disabled
                    className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md  text-sm text-gray-500 cursor-not-allowed"
                  />
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Timezone <span className="text-red-500">*</span></label>
                  <select
                    name="timezone"
                    value={formData.timezone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border bg-white border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Australia/Sydney">Australia/Sydney</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Asia/Tokyo">Asia/Tokyo</option>
                  </select>
                </div>

                {/* Info */}
                <div>
                    <div className="flex items-center text-sm text-gray-700 justify-between">
    <span className="font-medium">Enable Two-Factor Authentication</span>
    
    {/* Toggle switch */}
    <button
      onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
      className={`relative inline-flex items-center h-5 w-10 rounded-full transition ${
        twoFactorEnabled ? "bg-blue-500" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block w-4 h-4 transform bg-white rounded-full transition ${
          twoFactorEnabled ? "translate-x-5" : "translate-x-1"
        }`}
      ></span>
    </button>
  </div>
                  <p className="text-xs text-gray-400 mt-1">Additional security layer for account protection</p>
                </div>

                {/* Alert */}
                {message && (
                  <div className={`p-3 rounded-md text-sm ${message.includes('success') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {message}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDoctorModal(false);
                      setMessage('');
                      setFormData({
                        email: '',
                        password: '',
                        confirmPassword: '',
                        role: '',
                        timezone: 'Australia/Sydney'
                      });
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50"
                  >
                    {loading ? 'Adding Doctor...' : 'Add Doctor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


          {/* Add Nurse Modal */}
        {showNurseModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Add New Nurse</h2>
                <button
                  onClick={() => {
                    setShowNurseModal(false);
                    setMessage('');
                    setFormData({
                      email: '',
                      password: '',
                      confirmPassword: '',
                      role: '',
                      timezone: 'Australia/Sydney'
                    });
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Form */}
            <form onSubmit={(e) => handleSubmit(e, 'nurse')} className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Enter Name <span className="text-red-500">*</span></label>
                <input
                  type="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter name"
                />
              </div>
                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address <span className="text-red-500">*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter email address"
                  />
                </div>

                {/* Password and Confirm Password */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter password"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password <span className="text-red-500">*</span></label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Confirm password"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block  text-sm font-medium text-gray-700 mb-1">Role <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value="Nurse"
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md  text-sm text-gray-500 cursor-not-allowed"
                  />
                </div>

                {/* Timezone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Timezone <span className="text-red-500">*</span></label>
                  <select
                    name="timezone"
                    value={formData.timezone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Australia/Sydney">Australia/Sydney</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Asia/Tokyo">Asia/Tokyo</option>
                  </select>
                </div>

                {/* Toggle Info */}
                <div>
                              <div className="flex items-center text-sm text-gray-700 justify-between">
    <span className="font-medium">Enable Two-Factor Authentication</span>
    
    {/* Toggle switch */}
    <button
      onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
      className={`relative inline-flex items-center h-5 w-10 rounded-full transition ${
        twoFactorEnabled ? "bg-blue-500" : "bg-gray-300"
      }`}
    >
      <span
        className={`inline-block w-4 h-4 transform bg-white rounded-full transition ${
          twoFactorEnabled ? "translate-x-5" : "translate-x-1"
        }`}
      ></span>
    </button>
  </div>
          
                  <p className="text-xs text-gray-400 mt-1">Additional security layer for account protection.</p>
                </div>

                {/* Alert */}
                {message && (
                  <div className={`p-3 rounded-md text-sm ${message.includes('success') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {message}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNurseModal(false);
                      setMessage('');
                      setFormData({
                        email: '',
                        password: '',
                        confirmPassword: '',
                        role: '',
                        timezone: 'Australia/Sydney'
                      });
                    }}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:opacity-50"
                  >
                    {loading ? 'Adding Nurse...' : 'Add Nurse'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        </>  
  );
};

export default AdminDashboard;
