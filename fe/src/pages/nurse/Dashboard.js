import React from "react";
import { Link } from "react-router-dom";
import { Video } from 'lucide-react';
import Layout from "./Layout";

const NurseDashboard = () => {
  return (
    <Layout>
      {/* Top Stats */}
      <div className="mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">Welcome back, Nurse Emily</h2>
        <p className="text-gray-600">Tuesday, June 18, 2025</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl p-4 border border-gray-200 shadow-sm bg-green-50">
          <div className="text-sm text-gray-500 mb-1">Sessions Today</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">6</span>
            <span className="text-sm text-green-600 font-medium">+2 from yesterday</span>
          </div>
        </div>

        <div className="rounded-xl p-4 border border-gray-200 shadow-sm bg-yellow-50">
          <div className="text-sm text-gray-500 mb-1">Notes Pending</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">3</span>
            <span className="text-sm text-yellow-500 font-medium">Action required</span>
          </div>
        </div>

        <div className="bg-purple-50 rounded-xl p-4 border border-gray-200 shadow-sm">
          <div className="text-sm text-gray-500 mb-1">Active Patients</div>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">28</span>
            <span className="text-sm text-purple-600 font-medium">All on track</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Today's Sessions */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Today's Sessions</h2>
              <div className="flex space-x-3 text-sm">
                <button className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">Today</button>
                <button className="px-3 py-1 rounded-full text-gray-500 hover:text-black">Upcoming</button>
                <button className="px-3 py-1 rounded-full text-gray-500 hover:text-black">Completed</button>
              </div>
            </div>

            {[{
              time: "2:00 PM - 2:15 PM",
              name: "Sarah Wilson, 24",
              type: "Medication Check-in"
            }, {
              time: "3:30 PM - 3:45 PM",
              name: "Michael Brown, 31",
              type: "Subscription Follow-up"
            }].map((session, idx) => (
              <div key={idx} className="flex justify-between items-center bg-white border border-gray-100 rounded-lg p-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 text-gray-600 font-medium">
                 
                    <span>{session.time}</span>
                  </div>
                  <div className="text-sm font-semibold text-gray-900 mt-1">{session.name}</div>
                  <div className="text-sm text-gray-500">{session.type}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full font-medium">Scheduled</span>
                  <button className="flex items-center gap-1 bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1.5 rounded-md font-medium">
                    <Video className="w-4 h-4 text-white" />
                    Join Call
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Assigned Patients */}
          <div className="bg-white shadow rounded-lg p-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
              <h2 className="text-lg font-semibold text-gray-800">Assigned Patients</h2>
              <input type="text" placeholder="Search patients..." className="px-4 py-2 border border-gray-300 rounded-md text-sm w-full md:w-64" />
            </div>

            <div className="grid grid-cols-5 px-4 py-4 text-xs font-medium text-gray-600 bg-gray-100 rounded-lg">
              <div>Patient Name</div>
              <div>Diagnosis Status</div>
              <div>Subscription</div>
              <div>Next Visit</div>
              <div>Actions</div>
            </div>

            <div className="space-y-3 mt-2">
              {[{
                name: "Sarah Wilson",
                diagnosis: "ADHD / Under Review",
                status: "Active",
                nextVisit: "June 22, 2025 @ 10:00 AM"
              }, {
                name: "Michael Brown",
                diagnosis: "ADHD / Confirmed",
                status: "Paused",
                nextVisit: "June 25, 2025 @ 2:00 PM"
              }].map((p, idx) => (
                <div key={idx} className="grid grid-cols-5 items-center px-4 py-3 border border-gray-200 rounded-lg bg-white hover:border-blue-400 hover:bg-blue-50 transition">
                  <div className="text-sm text-gray-900 font-medium">{p.name}</div>
                  <div className="text-sm text-gray-600">{p.diagnosis}</div>
                  <div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${p.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{p.status}</span>
                  </div>
                  <div className="text-sm text-gray-600">{p.nextVisit}</div>
                  <div>
                    <Link to="/profile" className="text-blue-600 font-medium hover:underline text-sm">View Profile</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts & Quick Actions */}
        <div className="space-y-6">
          {/* Alerts */}
          <div className="bg-white shadow rounded-lg p-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Alerts & Reminders</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 bg-red-50 text-red-700 px-4 py-3 rounded-lg">
                <svg className="w-5 h-5 mt-0.5 text-red-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M12 4a8 8 0 100 16 8 8 0 000-16z" />
                </svg>
                <span>3 session notes pending<br />completion</span>
              </li>
              <li className="flex items-start gap-3 bg-yellow-50 text-yellow-800 px-4 py-3 rounded-lg">
                <svg className="w-5 h-5 mt-0.5 text-yellow-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M12 4a8 8 0 100 16 8 8 0 000-16z" />
                </svg>
                <span>2 patients due for review</span>
              </li>
              <li className="flex items-start gap-3 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg">
                <svg className="w-5 h-5 mt-0.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M12 4a8 8 0 100 16 8 8 0 000-16z" />
                </svg>
                <span>New protocol update available</span>
              </li>
            </ul>
          </div>

          {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
  <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
  <div className="grid grid-cols-1 gap-3 text-sm">

    {/* Add Clinical Note */}
    <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
      Add Clinical Note
    </button>

    {/* View All Sessions */}
    <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-5H3v5a2 2 0 002 2z" />
      </svg>
      View All Sessions
    </button>

    {/* Download Reports */}
    <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4  py-4  rounded-md hover:bg-gray-50 transition">
      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v16h16V4H4zm4 8h8m-4-4v8" />
      </svg>
      Download Reports
    </button>

    {/* Contact Admin */}
    <button className="flex items-center gap-3 text-gray-900 border border-gray-200  py-4 px-4 rounded-md hover:bg-gray-50 transition">
      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5h2l3.6 7.59a1 1 0 00.9.41h7.72a1 1 0 00.95-.68l3.24-8.24A1 1 0 0020.5 3H6" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 13a4 4 0 11-8 0" />
      </svg>
      Contact Admin
    </button>

  </div>
</div>

        </div>
      </div>
    </Layout>
  );
};

export default NurseDashboard;