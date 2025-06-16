import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Psychiatrist Components
import PsychiatristDashboard from '../pages/psychiatrist/Dashboard';

const PsychiatristRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PsychiatristDashboard />} />
    </Routes>
  );
};

export default PsychiatristRoutes; 