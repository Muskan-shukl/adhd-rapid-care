import React from 'react';
import { Link } from 'react-router-dom';

const PsychiatristDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center text-center">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Psychiatrist Dashboard</h1>

      <p className="text-gray-600 mb-6">
        Welcome to your portal, where you can manage appointments and patient reviews.
      </p>

      <Link to="/logout" className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700">
        Logout
      </Link>
    </div>
  );
};

export default PsychiatristDashboard;
