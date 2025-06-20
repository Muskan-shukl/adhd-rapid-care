import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Psychiatrist Components
import PsychiatristDashboard from '../pages/psychiatrist/Dashboard';
import PsychiatristCalendar from '../pages/psychiatrist/Calendar';

const PsychiatristRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PsychiatristDashboard />} />
      <Route path="calendar" element={<PsychiatristCalendar />} />
    </Routes>
  );
};

export default PsychiatristRoutes; 