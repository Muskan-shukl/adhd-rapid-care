import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Admin Components
import AdminDashboard from '../pages/admin/Dashboard';
import AdminUser from '../pages/admin/Users';
import Sessions from '../pages/admin/Sessions';

const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="users" element={<AdminUser />} />
      <Route path="sessions" element={<Sessions />} />
    </Routes>
  );
};

export default AdminRoutes;
