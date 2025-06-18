import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from './Layout';

const NurseDashboard = () => {


  return (
    <Layout>
     
        <h1 className="text-3xl font-bold text-gray-800 mb-4">Nurse Dashboard</h1>

        <p className="text-gray-600 mb-6">
          Welcome to the Nurse Portal. Here you'll manage patient tasks and appointments.
        </p>

        <Link to="/logout" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-red-700">
          Logout
        </Link>
     
    </Layout>
  );
};

export default NurseDashboard;
