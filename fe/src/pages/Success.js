import React from "react";
import { useNavigate } from "react-router-dom";
// import Header from './landing/Header';
// import Footer from './landing/Footer';

const appointmentDetails = {
  doctor: {
    name: "Dr. Lisa Morgan",
    specialization: "Psychiatrist, MBBS, MD",
    image: "https://i.pravatar.cc/150?img=1",
  },
  date: "Wednesday, July 17th, 2025",
  time: "10:30 AM – 11:00 AM",
  location: "Online Session (Zoom)",
  duration: "30 minutes",
};

const importantInfo = [
  "You'll receive a reminder 15 minutes before your session",
  "Please complete your assessment beforehand",
  "Need help? Contact support at support@adhdrapidcare.com",
];

const SuccessPage = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Sticky Header */}
      {/* <div className="sticky top-0 z-50 bg-white shadow">
        <Header />
      </div> */}

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center px-4 py-10 font-sans">
        <div className="w-full max-w-xl">
          {/* Confirmation Header */}
          <div className="relative text-center py-12">
            <button
              onClick={handleGoBack}
              className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-center w-10 h-10 rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <svg
                className="w-5 h-5 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full mb-4">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold text-blue-600 mb-1">
              Appointment Confirmed!
            </h2>
            <p className="text-gray-500 text-sm sm:text-base">
              Your session has been successfully booked
            </p>
          </div>

          {/* Appointment Card */}
          <div className="bg-white rounded-2xl shadow-md p-12 border border-gray-100 mb-6">
            {/* Doctor Info */}
            <div className="flex items-center gap-4 mb-6">
              <img
                src={appointmentDetails.doctor.image}
                alt={appointmentDetails.doctor.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  {appointmentDetails.doctor.name}
                </h2>
                <p className="text-sm text-gray-500">
                  {appointmentDetails.doctor.specialization}
                </p>
              </div>
            </div>

            {/* Appointment Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm text-gray-700 mb-6">
              <DetailItem
                icon="calendar"
                label="Date"
                value={appointmentDetails.date}
              />
              <DetailItem
                icon="time"
                label="Time"
                value={appointmentDetails.time}
              />
              <DetailItem
                icon="location"
                label="Location"
                value={appointmentDetails.location}
              />
              <DetailItem
                icon="duration"
                label="Duration"
                value={appointmentDetails.duration}
              />
            </div>

            {/* Join Zoom */}
            <button
              className="w-full bg-blue-300 text-white font-semibold py-3 rounded-lg mb-2 cursor-not-allowed opacity-50"
              disabled
            >
              Join Zoom Meeting
            </button>

            <p className="text-center text-xs text-gray-400 mb-5">
              Link will be available 24 hours before session
            </p>

            {/* Calendar + Dashboard Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 border border-blue-400 text-blue-600 font-medium py-2.5 rounded-md hover:bg-blue-50 transition text-sm whitespace-nowrap">
                <GoogleIcon />
                Add to Google Calendar
              </button>
              <button className="bg-blue-500 text-white font-medium py-2.5 rounded-md hover:bg-blue-600 transition text-sm">
                Go to Dashboard
              </button>
            </div>
          </div>

          {/* Important Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 mb-4 text-sm">
              <InfoIcon />
              Important Information
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              {importantInfo.map((info, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <span>{info}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Links */}
          <div className="text-center">
            <button className="text-emerald-600 font-medium hover:underline mb-2 inline-flex items-center gap-1">
              Reschedule Appointment
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
            <br />
            <button className="text-red-500 font-medium hover:underline">
              Cancel Appointment
            </button>
          </div>
        </div>
      </main>

      {/* Always-visible Footer */}
      {/* <Footer /> */}
    </div>
  );
};

// DetailItem
const DetailItem = ({ icon, label, value }) => {
  const icons = {
    calendar: (
      <svg
        className="w-4 h-4 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
    time: (
      <svg
        className="w-4 h-4 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    location: (
      <svg
        className="w-4 h-4 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
    duration: (
      <svg
        className="w-4 h-4 text-gray-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  };

  return (
    <div className="flex items-start gap-3">
      <div className="mt-1">{icons[icon]}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  );
};

// Icons
const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 48 48">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.42-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.82l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

const InfoIcon = () => (
  <svg
    className="w-5 h-5 text-gray-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export default SuccessPage;
