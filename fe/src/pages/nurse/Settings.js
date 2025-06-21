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
  {/* Header */}
  <h2 className="text-lg font-semibold text-gray-700 mb-6 flex items-center gap-2">
    <img
      src="/images/SVG (8).svg"
      alt="Account Icon"
      className="w-5 h-5 object-contain"
    />
    Account Information
  </h2>

  <div className="flex flex-col sm:flex-row items-stretch gap-6">
    {/* Left column: Profile image and Upload icon */}
  <div className="flex flex-col items-center sm:w-28 flex-shrink-0">
  <img
    src="https://randomuser.me/api/portraits/women/44.jpg"
    alt="Profile"
    className="w-28 h-28 rounded-full object-cover border-2 border-gray-100"
  />

  <label className="cursor-pointer mt-1 ml-16">
    <input type="file" className="hidden" />
    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white hover:bg-blue-600 transition">
      <svg
        className="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
        ></path>
      </svg>
    </div>
  </label>
</div>


    {/* Right column: Form Fields */}
    <div className="flex-1 w-full flex flex-col">
      {/* Full Name */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 font-medium mb-1">Full Name</label>
        <input
          type="text"
          placeholder="Sarah Johnson"
          readOnly
          className="w-full bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none"
        />
      </div>

      {/* Email Address */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 font-medium mb-1">Email Address</label>
        <input
          type="email"
          placeholder="sarah.johnson@adhdcare.com"
          readOnly
          className="w-full bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none"
        />
      </div>
      
      {/* Spacer to push content down */}
      <div className="flex-grow"></div>

      {/* Timezone + Button at the bottom */}
      <div className="flex items-end gap-4">
        {/* Timezone Dropdown */}
        <div className="flex-1">
          <label className="block text-sm text-gray-600 font-medium mb-1">Timezone</label>
          <div className="relative w-full">
            <select
              defaultValue="ET"
              className="appearance-none w-full border border-gray-200 rounded-md px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 pr-10"
            >
              <option value="ET">Eastern Time (ET)</option>
              <option value="CT">Central Time (CT)</option>
              <option value="PT">Pacific Time (PT)</option>
            </select>
            {/* Custom Dropdown Icon */}
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg
                className="w-4 h-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Change Password Button */}
        <div className="flex-shrink-0 ">
          <button className="bg-white text-blue-600 font-medium px-4 py-2 rounded-md border border-blue-500 hover:bg-blue-50 transition text-sm whitespace-nowrap">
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
           <img
      src="/images/SVG (9).svg" // Update this path
      alt="Account Icon"
      className="w-5 h-5 object-contain"
    />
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
                  className="border border-gray-300 rounded-md px-2 py-1 bg-white text-sm focus:ring-1 focus:ring-blue-500"
                >
                  {timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
                <span className="text-sm text-gray-500">to</span>
                <select
                  value={availability[index].to}
                  onChange={(e) => handleTimeChange(index, "to", e.target.value)}
                  className="border border-gray-300 rounded-md bg-white px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
                >
                  {timeOptions.map((time) => <option key={time} value={time}>{time}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>

        {/* Zoom + Session + Notification */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
  {/* Header */}
  <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
    <img
      src="/images/SVG (5).svg" // your icon path
      alt="Zoom Icon"
      className="w-5 h-5 object-contain"
    />
    Zoom Integration
  </h2>

  {/* Status & Email Row */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
    <div>
      <span className="inline-block bg-blue-100 text-blue-600 text-xs font-semibold px-2 py-1 rounded mb-1">
        Connected
      </span>
      <p className="text-sm text-gray-700">
        Connected as <span className="font-medium">sarah.johnson@adhdcare.com</span>
      </p>
    </div>

    {/* Connect Zoom Button */}
    <div className="mt-2 sm:mt-0">
      <button className="bg-blue-500 text-white px-4 py-2 text-sm rounded-md hover:bg-blue-600 transition">
        Connect Zoom
      </button>
    </div>
  </div>

  {/* Revoke Link */}
  <button className="text-sm text-red-600 font-medium hover:underline">
    Revoke Zoom Access
  </button>
</div>
<div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
  {/* Header */}
  <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center gap-2">
    <img
      src="/images/SVG (6).svg" // update path
      alt="Session Icon"
      className="w-5 h-5 object-contain"
    />
    Session Preferences
  </h2>

  {/* Content Row */}
  <div className="flex flex-col sm:flex-row sm:items-start  gap-4">
    
    {/* Left: Dropdown */}
    <div className="w-full sm:w-1/2">
      <label className="block text-xs text-gray-500 mb-1">Default Session Length</label>
      <div className="relative w-full">
        <select className="appearance-none w-full border border-gray-300 rounded-md px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 pr-10">
          <option>15 minutes</option>
          <option>30 minutes</option>
          <option>45 minutes</option>
          <option>60 minutes</option>
        </select>

        {/* Custom Dropdown Icon */}
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
          <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>

    {/* Right: Label on top, Toggle below */}
    <div className="flex flex-col gap-1">
      <span className="text-sm text-gray-700">Auto-start Zoom on session launch</span>
      <div className="flex items-center gap-2">
  {/* Toggle Switch */}
  <button
    onClick={() => setAutoStartZoom(!autoStartZoom)}
    className={`relative inline-flex items-center h-6 w-11 rounded-full transition ${autoStartZoom ? "bg-blue-500" : "bg-gray-300"}`}
  >
    <span
      className={`inline-block w-5 h-5 transform bg-white rounded-full transition ${autoStartZoom ? "translate-x-5" : "translate-x-1"}`}
    ></span>
  </button>

  {/* Label beside toggle */}
  <span className="text-sm text-blue-500">Enabled</span>
</div>

    </div>
  </div>

          {/* Notifications */}
         
        </div>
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
              <label className="block  text-xs text-gray-500 mb-1">Notification timing</label>
<div className="relative">
  <select className="appearance-none border border-gray-300 rounded-md px-4 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 pr-12">
    <option>15 minutes before</option>
    <option>30 minutes before</option>
    <option>45 minutes before</option>
    <option>60 minutes before</option>
  </select>

  {/* Custom Dropdown Icon */}
  <div className="pointer-events-none absolute inset-y-0 left-40  flex items-center">
    <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </div>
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
