import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Nurse Components
import NurseDashboard from '../pages/nurse/Dashboard';

const NurseRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<NurseDashboard />} />
    </Routes>
  );
};

export default NurseRoutes; 