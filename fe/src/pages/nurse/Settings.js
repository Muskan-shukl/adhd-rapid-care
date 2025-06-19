import React, { useState } from "react";
import Layout from "./Layout";

const Settings = () => {
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const [availability, setAvailability] = useState(
    days.map(() => ({
      enabled: true,
      from: "9:00 AM",
      to: "5:00 PM",
    }))
  );

  const [autoStartZoom, setAutoStartZoom] = useState(true);
  const [emailReminders, setEmailReminders] = useState(true);

  const handleToggle = (index) => {
    const updated = [...availability];
    updated[index].enabled = !updated[index].enabled;
    setAvailability(updated);
  };

  const handleTimeChange = (index, key, value) => {
    const updated = [...availability];
    updated[index][key] = value;
    setAvailability(updated);
  };

  const timeOptions = [
    "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM",
    "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM",
    "4:00 PM", "5:00 PM", "6:00 PM", "7:00 PM",
  ];

  return (
    <Layout>
      <div className="space-y-10">

        {/* Account Info */}
<div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A10.006 10.006 0 0112 2a10.006 10.006 0 016.879 15.804M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
    Account Information
  </h2>

  <div className="flex flex-col sm:flex-row items-start gap-6">
    {/* Profile Image */}
    <img
      src="https://randomuser.me/api/portraits/women/44.jpg"
      alt="Profile"
      className="w-28 h-28 rounded-full object-cover border border-blue-200"
    />

    {/* Info Fields */}
    <div className="flex-1 w-full space-y-4">
      {/* Full Name */}
      <div>
        <label className="block text-sm text-gray-600 font-medium mb-1">Full Name</label>
        <input
          type="text"
          value="Sarah Johnson"
          readOnly
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm text-gray-600 font-medium mb-1">Email Address</label>
        <input
          type="email"
          value="sarah.johnson@adhdcare.com"
          readOnly
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      {/* Timezone + Icon + Button Row */}
      <div className="flex flex-col sm:flex-row items-end gap-4">
        {/* Timezone Select + Icon */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Clock Icon (LEFT side) */}
          <div className="mt-6 bg-blue-100 p-2 rounded-full">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>

          {/* Timezone Dropdown */}
          <div className="w-full">
            <label className="block text-sm text-gray-600 font-medium mb-1">Timezone</label>
            <select
              defaultValue="ET"
              className="w-full border border-gray-300 rounded-md px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ET">Eastern Time (ET)</option>
              <option value="CT">Central Time (CT)</option>
              <option value="PT">Pacific Time (PT)</option>
            </select>
          </div>
        </div>

        {/* Change Password Button */}
        <div className="sm:ml-auto">
          <button className="bg-white text-blue-700 text-sm font-medium px-4 py-2 mb-6 rounded-md border border-blue-500 transition">
            Change Password
          </button>
        </div>
      </div>
    </div>
  </div>
</div>



        {/* Availability Settings */}
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2v-5H3v5a2 2 0 002 2zM3 10h18V8a2 2 0 00-2-2h-3.5a1 1 0 01-1-1V4h-5v1a1 1 0 01-1 1H5a2 2 0 00-2 2v2z" />
            </svg>
            Availability Settings
          </h2>

          {days.map((day, index) => (
            <div key={day} className="flex flex-col sm:flex-row  border rounded-md px-4 py-3 mb-3 gap-3 sm:gap-6">
              <div className="w-28 text-sm font-medium text-gray-700">{day}</div>
              <button
                onClick={() => handleToggle(index)}
                className={`w-10 h-6 rounded-full relative transition-colors duration-200 ${availability[index].enabled ? "bg-blue-500" : "bg-gray-300"}`}
              >
                <span className={`absolute left-0 top-0 h-6 w-6 bg-white rounded-full shadow transform transition-transform duration-200 ${availability[index].enabled ? "translate-x-4" : ""}`}></span>
              </button>
              <div className="flex items-center gap-2">
                <select
                  value={availability[index].from}
                  onChange={(e) => handleTimeChange(index, "from", e.target.value)}
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                >
                  {timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
                <span className="text-sm text-gray-500">to</span>
                <select
                  value={availability[index].to}
                  onChange={(e) => handleTimeChange(index, "to", e.target.value)}
                  className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                >
                  {timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>

        {/* Zoom + Session + Notification */}
        <div className="space-y-8">
          {/* Zoom */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v1a3 3 0 01-3 3H6a3 3 0 01-3-3V9a3 3 0 013-3h6a3 3 0 013 3v1z" />
              </svg>
              Zoom Integration
            </h2>
            <p className="text-sm text-blue-600 font-medium mb-1">Connected</p>
            <p className="text-sm text-gray-700 mb-3">Connected as <span className="font-medium">sarah.johnson@adhdcare.com</span></p>
            <button className="text-sm text-red-600 font-medium hover:underline">Revoke Zoom Access</button>
            <div className="mt-4">
              <button className="bg-blue-600 text-white px-4 py-2 text-sm rounded-md hover:bg-blue-700 transition">Connect Zoom</button>
            </div>
          </div>

          {/* Session Preferences */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2v-5H3v5a2 2 0 002 2zM3 10h18V8a2 2 0 00-2-2h-3.5a1 1 0 01-1-1V4h-5v1a1 1 0 01-1 1H5a2 2 0 00-2 2v2z" />
              </svg>
              Session Preferences
            </h2>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="w-full sm:w-1/2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Default Session Length</label>
                <select className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500">
                  <option>15 minutes</option>
                  <option>30 minutes</option>
                  <option>45 minutes</option>
                  <option>60 minutes</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-700">Auto-start Zoom on session launch</span>
                <button
                  onClick={() => setAutoStartZoom(!autoStartZoom)}
                  className={`relative inline-flex items-center h-6 w-11 rounded-full ${autoStartZoom ? "bg-blue-500" : "bg-gray-300"} transition`}
                >
                  <span className={`inline-block w-5 h-5 transform bg-white rounded-full transition ${autoStartZoom ? "translate-x-5" : "translate-x-1"}`}></span>
                </button>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 01-6 0v-1m6 0H9" />
              </svg>
              Notification Settings
            </h2>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-800">Email reminders for upcoming sessions</p>
                <p className="text-xs text-gray-500">Receive email notifications before sessions</p>
              </div>
              <button
                onClick={() => setEmailReminders(!emailReminders)}
                className={`relative inline-flex items-center h-6 w-11 rounded-full ${emailReminders ? "bg-blue-500" : "bg-gray-300"} transition`}
              >
                <span className={`inline-block w-5 h-5 transform bg-white rounded-full transition ${emailReminders ? "translate-x-5" : "translate-x-1"}`}></span>
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Notification timing</label>
              <select className="w-full sm:w-1/3 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500">
                <option>5 minutes before</option>
                <option>10 minutes before</option>
                <option selected>15 minutes before</option>
                <option>30 minutes before</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="text-right">
          <button className="bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded-md hover:bg-blue-700 transition">
            Save Changes
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
