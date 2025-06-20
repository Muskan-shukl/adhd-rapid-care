import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Psychiatrist Components
import PsychiatristDashboard from '../pages/psychiatrist/Dashboard';
import PsychiatristCalendar from '../pages/psychiatrist/Calendar';
import Settings from '../pages/psychiatrist/Settings'; 

// Coming Soon Component
import ComingSoon from '../components/ComingSoon'; 

const PsychiatristRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PsychiatristDashboard />} />
      <Route path="calendar" element={<PsychiatristCalendar />} />
      <Route path="settings" element={<Settings />} />
      
      {/* Catch-all route for unimplemented psychiatrist pages */}
      <Route path="*" element={<ComingSoon 
        title="Coming Soon"
        subtitle="Psychiatrist feature under development"
        description="This psychiatrist feature is currently being developed. Please check back soon for updates!"
      />} />
    </Routes>
  );
};

export default PsychiatristRoutes; 