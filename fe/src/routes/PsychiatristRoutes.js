import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Psychiatrist Components
import PsychiatristDashboard from '../pages/psychiatrist/Dashboard';
import PsychiatristCalendar from '../pages/psychiatrist/Calendar';
import Settings from '../pages/psychiatrist/Settings'; 
const PsychiatristRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PsychiatristDashboard />} />
      <Route path="calendar" element={<PsychiatristCalendar />} />
      <Route path="settings" element={<Settings />} /> 
    </Routes>
  );
};

export default PsychiatristRoutes; 