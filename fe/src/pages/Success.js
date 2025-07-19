import React from 'react';
import { useNavigate } from 'react-router-dom';

const HardcodedSuccessPage = () => {
  const navigate = useNavigate();

  const appointmentDetails = {
    doctor: {
      name: 'Dr. Jane Smith',
      specialization: 'Psychiatrist, MBBS, MD',
      image: 'https://i.pravatar.cc/150?img=47'
    },
    date: '2025-07-21',
    formattedDate: 'Monday, July 21, 2025',
    time: '10:00 AM – 10:30 AM',
    location: 'Online Session (Zoom)',
    duration: '30 minutes',
  };

  const importantInfo = [
    "You'll receive a reminder 15 minutes before your session",
    'Please complete your assessment beforehand',
    'Need help? Contact support at support@adhdrapidcare.com'
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <main className="flex-grow flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl">
          {/* Header */}
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-blue-600 mb-1">Booking Confirmed!</h2>
            <p className="text-gray-500 text-sm">Your session has been booked and confirmed</p>
          </div>

          {/* Appointment Card */}
          <div className="bg-white rounded-2xl shadow-md p-10 border border-gray-100 mb-6">
            {/* Doctor Info */}
            <div className="flex items-center gap-4 mb-6">
              <img src={appointmentDetails.doctor.image} alt={appointmentDetails.doctor.name} className="w-12 h-12 rounded-full object-cover" />
              <div>
                <h2 className="text-base font-semibold text-gray-900">{appointmentDetails.doctor.name}</h2>
                <p className="text-sm text-gray-500">{appointmentDetails.doctor.specialization}</p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm text-gray-700 mb-6">
              <DetailItem icon="calendar" label="Date" value={appointmentDetails.formattedDate} />
              <DetailItem icon="time" label="Time" value={appointmentDetails.time} />
              <DetailItem icon="location" label="Location" value={appointmentDetails.location} />
              <DetailItem icon="duration" label="Duration" value={appointmentDetails.duration} />
            </div>

            <button
              className="w-full bg-blue-300 text-white font-semibold py-3 rounded-lg mb-2 cursor-not-allowed opacity-50"
              disabled
            >
              Join Zoom Meeting
            </button>
            <p className="text-center text-xs text-gray-400 mb-5">
              Link will be available 24 hours before session
            </p>

            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-all"
              >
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
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{info}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      </main>
    </div>
  );
};

const DetailItem = ({ icon, label, value }) => {
  const icons = {
    calendar: <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    time: <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    location: <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    duration: <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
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

const InfoIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default HardcodedSuccessPage;