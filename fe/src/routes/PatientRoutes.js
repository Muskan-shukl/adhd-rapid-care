import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Patient Components
import PatientDashboard from '../pages/patient/Dashboard';

const PatientRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PatientDashboard />} />
    </Routes>
  );
};

export default PatientRoutes; 