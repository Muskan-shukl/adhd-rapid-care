import React from 'react';
import { handleLogout } from '../../services/api';

const PatientDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Patient Dashboard</h1>

      <p className="text-gray-600 mb-6">
        Welcome to your portal. Begin your ADHD assessment or manage appointments.
      </p>

      <button 
        onClick={handleLogout}
        className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700"
      >
        Logout
      </button>
    </div>
  );
};

export default PatientDashboard;
