import React from "react";
import Layout from "./Layout";

const PatientDashboard = () => {
  return (
    <Layout>
      {/* Page Title */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Patient Dashboard
        </h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's an overview of your ADHD care journey.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-6">
        <div className="bg-green-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">
              Next Appointment
            </h3>
            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full font-medium">
              Today
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">
            2:30 PM
          </p>
          <p className="text-xs text-gray-500 mt-1">Dr. Sarah Wilson</p>
        </div>

        <div className="bg-blue-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">
              Active Prescriptions
            </h3>
            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full font-medium">
              3
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">3</p>
          <p className="text-xs text-gray-500 mt-1">All up to date</p>
        </div>

        <div className="bg-purple-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">
              Assessment Score
            </h3>
            <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">
              Good
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">85%</p>
          <p className="text-xs text-gray-500 mt-1">Last updated: 2 days ago</p>
        </div>

        <div className="bg-yellow-50 border border-gray-200 rounded-lg shadow-md p-4 md:p-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">
              Progress Streak
            </h3>
            <span className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded-full font-medium">
              +5 days
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900">12</p>
          <p className="text-xs text-gray-500 mt-1">Days consistent</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Recent Activity
              </h2>
              <p className="text-gray-500 mt-1">
                Your latest appointments and updates
              </p>
            </div>
            <div className="bg-gray-100 rounded-xl p-3">
              <svg
                className="w-6 h-6 text-gray-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-green-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Appointment Scheduled
                </p>
                <p className="text-xs text-gray-500">
                  Next session with Dr. Wilson on Dec 20, 2:30 PM
                </p>
              </div>
              <span className="text-xs text-gray-400">2 hours ago</span>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Prescription Updated
                </p>
                <p className="text-xs text-gray-500">
                  Dosage adjusted for Adderall XR
                </p>
              </div>
              <span className="text-xs text-gray-400">1 day ago</span>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-purple-600"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" />
                </svg>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  Progress Report
                </p>
                <p className="text-xs text-gray-500">
                  Your latest assessment shows improvement
                </p>
              </div>
              <span className="text-xs text-gray-400">2 days ago</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-6">
            Quick Actions
          </h2>

          <div className="space-y-4">
            <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors">
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
                </svg>
                <span>Book Appointment</span>
              </div>
            </button>

            <button className="w-full bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors">
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                </svg>
                <span>Start Assessment</span>
              </div>
            </button>

            <button className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors">
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" />
                </svg>
                <span>View Progress</span>
              </div>
            </button>

            <button className="w-full bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors">
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
                <span>Update Profile</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PatientDashboard;
