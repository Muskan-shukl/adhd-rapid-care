import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Nurse Components
import NurseDashboard from '../pages/nurse/Dashboard';
import Settings from '../pages/nurse/Settings';

// Coming Soon Component
import ComingSoon from '../components/ComingSoon';

const NurseRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<NurseDashboard />} />
      <Route path="settings" element={<Settings />} />
      
      {/* Catch-all route for unimplemented nurse pages */}
      <Route path="*" element={<ComingSoon 
        title="Coming Soon"
        subtitle="Nurse feature under development"
        description="This nurse feature is currently being developed. Please check back soon for updates!"
      />} />
    </Routes>
  );
};

export default NurseRoutes; 