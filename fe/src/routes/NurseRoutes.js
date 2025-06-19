import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Nurse Components
import NurseDashboard from '../pages/nurse/Dashboard';
import NurseSettings from '../pages/nurse/Settings';

const NurseRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<NurseDashboard />} />
      <Route path="settings" element={<NurseSettings />} /> {/* ✅ */}
    </Routes>
  );
};

export default NurseRoutes; 