import React from 'react';
import { Link } from 'react-router-dom';

const NurseDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Nurse Dashboard</h1>

      <p className="text-gray-600 mb-6">
        Welcome to the Nurse Portal. Here you'll manage patient tasks and appointments.
      </p>

      <Link to="/logout" className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700">
        Logout
      </Link>
    </div>
  );
};

export default NurseDashboard;
