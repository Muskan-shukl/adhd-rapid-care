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
const [sessionDuration, setSessionDuration] = useState('30 minutes');
  const [autoJoin, setAutoJoin] = useState(false);
  const [notesPopup, setNotesPopup] = useState(false);
  const [manualApproval, setManualApproval] = useState(false);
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
  const [bufferTime, setBufferTime] = useState("10 minutes");
  const [postSessionEmails, setPostSessionEmails] = useState(true);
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

  {/* Fields Section */}
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
    {/* Full Name */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
      <input
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-600"
        placeholder="Dr. Sarah Wilson"
        readOnly
      />
    </div>

    {/* Email */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
      <input
        className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-sm text-gray-600"
        placeholder="sarah.wilson@psychmed.com"
        readOnly
      />
    </div>

    {/* Timezone */}
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
      <select className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white">
        <option>Australia/Sydney</option>
      </select>
    </div>

    {/* 2FA */}
    <div className="flex items-center space-x-2 mt-7 sm:mt-0">
      <span className="text-gray-600 text-sm font-medium">Two-Factor Authentication:</span>
      <span className="text-sm text-gray-500">Not enabled</span>
    </div>
  </div>

  {/* Change Password */}
  <button className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-2">
    <img
      src="/images/SVG (16).svg"
      alt="Change Icon"
      className="w-4 h-4 object-contain"
    />
    Change Password
  </button>
</div>
 




        {/* Availability Settings */}
 <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
  <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
    {/* <img
      src="/images/SVG (9).svg"
      alt="Account Icon"
      className="w-5 h-5 object-contain"
    /> */}
    Availability Settings
  </h2>

  {days.map((day, index) => (
    <div
      key={day}
      className="flex flex-col sm:flex-row justify-between items-start sm:items-center border rounded-md px-4 py-3 mb-3 gap-3 sm:gap-6"
    >
      {/* Day Label */}
      <div className="w-28 text-sm font-medium text-gray-700">{day}</div>

      {/* Right Side: Toggle + Time Range */}
      <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap sm:justify-end w-full sm:w-auto">
        {/* Toggle */}
        <button
          onClick={() => handleToggle(index)}
          className={`w-10 h-6 rounded-full relative transition-colors duration-200 ${
            availability[index].enabled ? "bg-blue-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`absolute left-0 top-0 h-6 w-6 bg-white rounded-full shadow transform transition-transform duration-200 ${
              availability[index].enabled ? "translate-x-4" : ""
            }`}
          ></span>
        </button>

        {/* Time Selectors */}
        <div className="flex items-center gap-2">
          <select
            value={availability[index].from}
            onChange={(e) => handleTimeChange(index, "from", e.target.value)}
            className="border border-gray-300 rounded-md px-2 py-1 bg-white text-sm focus:ring-1 focus:ring-blue-500"
          >
            {timeOptions.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
          <span className="text-sm text-gray-500">to</span>
          <select
            value={availability[index].to}
            onChange={(e) => handleTimeChange(index, "to", e.target.value)}
            className="border border-gray-300 rounded-md bg-white px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500"
          >
            {timeOptions.map((time) => (
              <option key={time} value={time}>
                {time}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  ))}

  {/* Divider */}
  <hr className="my-6" />

  {/* Session Buffer Time */}
  <div className="space-y-2">
    <div className="flex items-center gap-2">
      <svg
        className="w-4 h-4 text-blue-500"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div>
        <p className="text-sm font-medium text-gray-700">Session Buffer Time</p>
        <p className="text-xs text-gray-500">Time between sessions</p>
      </div>
    </div>

    <select
      value={bufferTime}
      onChange={(e) => setBufferTime(e.target.value)}
      className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
    >
      <option>5 minutes</option>
      <option>10 minutes</option>
      <option>15 minutes</option>
      <option>30 minutes</option>
    </select>
  </div>
</div>


        {/* Zoom + Session + Notification */}
  <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
  {/* Section Title */}
  <h2 className="text-lg font-semibold text-gray-800 mb-4">Zoom Integration</h2>

  {/* Zoom Integration Card */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 py-4">
    
    {/* Left: Zoom Info + Button */}
    <div>
      <div className="flex items-center gap-3 mb-2">
        <img
          src="/images/SVG (14).svg" // update with correct path
          alt="Zoom Icon"
          className="w-5 h-5 object-contain"
        />
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Zoom Account</h3>
          <p className="text-sm text-gray-500">Connect your Zoom account for video sessions</p>
        </div>
      </div>

      <button className="bg-blue-600 text-white px-4 py-1.5 text-sm rounded-md hover:bg-blue-700 transition">
        Connect Zoom Account
      </button>
    </div>

    {/* Right: Status */}
    <div className="flex items-center gap-2 mb-10 ">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4 text-blue-500"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414L9 13.414l4.707-4.707z"
          clipRule="evenodd"
        />
      </svg>
      <span className="text-sm text-blue-600 font-medium ">Not Connected</span>
    </div>
  </div>
</div>

<div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
      {/* Header */}
      <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
        {/* <img
          src="/images/SVG (14).svg"
          alt="Session Icon"
          className="w-5 h-5 object-contain"
        /> */}
        Session Preferences
      </h2>

      {/* Dropdown */}
      <div className="mb-6">
        <label className="block text-sm text-gray-700 mb-1">Default Session Duration</label>
        <div className="relative">
          <select
            value={sessionDuration}
            onChange={(e) => setSessionDuration(e.target.value)}
            className="appearance-none w-full border border-gray-300  bg-white rounded-md px-4 py-2 text-sm  pr-10 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option>15 minutes</option>
            <option>30 minutes</option>
            <option>45 minutes</option>
            <option>60 minutes</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-4">
        {/* Toggle Row */}
        {[
          {
            label: "Auto-join patient at start",
            sub: "Automatically join video calls when session starts",
            value: autoJoin,
            set: setAutoJoin
          },
          {
            label: "Enable session notes popup",
            sub: "Show notes popup after each session",
            value: notesPopup,
            set: setNotesPopup
          },
          {
            label: "Require manual note approval",
            sub: "Review and approve notes before sending to patient",
            value: manualApproval,
            set: setManualApproval
          }
        ].map((item, i) => (
          <div key={i} className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-800">{item.label}</p>
              <p className="text-xs text-gray-500">{item.sub}</p>
            </div>
            <button
              onClick={() => item.set(!item.value)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${item.value ? 'bg-blue-500' : 'bg-gray-300'}`}
            >
              <span
                className={`inline-block h-5 w-5 transform bg-white rounded-full transition-transform duration-200 ${item.value ? 'translate-x-5' : 'translate-x-1'}`}
              />
            </button>
          </div>
        ))}
      </div>
    </div>

<div className="bg-white border border-gray-200 rounded-md p-6 shadow-sm">
      <h2 className="text-base font-semibold text-gray-900 mb-4">Notifications</h2>

      {/* Email Reminder Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm font-medium text-gray-800">Email reminders before session</p>
          <p className="text-xs text-gray-500">Send reminders 1 hour before session</p>
        </div>
        <button
          onClick={() => setEmailReminders(!emailReminders)}
          className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors duration-300 ${
            emailReminders ? 'bg-blue-500' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform bg-white rounded-full transition-transform duration-300 ${
              emailReminders ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Post-Session Summary Toggle */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-800">Post-session summary emails</p>
          <p className="text-xs text-gray-500">Receive summary after each session</p>
        </div>
        <button
          onClick={() => setPostSessionEmails(!postSessionEmails)}
          className={`relative inline-flex items-center h-6 w-11 rounded-full transition-colors duration-300 ${
            postSessionEmails ? 'bg-blue-500' : 'bg-gray-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform bg-white rounded-full transition-transform duration-300 ${
              postSessionEmails ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
        {/* Save Button */}
        <div className="flex items-center justify-between mt-6">
  <button className="text-sm text-gray-600 hover:underline">
    Reset to Default
  </button>
  
  <button className="bg-blue-600 text-white text-sm font-semibold px-6 py-2 rounded-md hover:bg-blue-700 transition">
    Save Changes
  </button>
</div>

      </div>
    </Layout>
  );
};

export default Settings;
