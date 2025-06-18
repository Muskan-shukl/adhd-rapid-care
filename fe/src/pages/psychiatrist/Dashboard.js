import React from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';
const PsychiatristDashboard = () => {
  return (
    <Layout>
   
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Psychiatrist Dashboard</h1>

      <p className="text-gray-600 mb-6">
        Welcome to your portal, where you can manage appointments and patient reviews.
      </p>

      <Link to="/logout" className="bg-red-600 text-white px-6 py-2 rounded-md hover:bg-red-700">
        Logout
      </Link>
     
    </Layout>
  );
};

export default PsychiatristDashboard;
