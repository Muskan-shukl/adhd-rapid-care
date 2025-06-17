import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Admin Components
import AdminDashboard from '../pages/admin/Dashboard';
<<<<<<< Updated upstream
import AdminUser from '../pages/admin/Users';
const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="users" element={<AdminUser />} />
    </Routes>
=======
import Sessions from '../pages/admin/Sessions'; 

const AdminRoutes = () => {
  return (
   <Routes>
  <Route path="/" element={<Navigate to="dashboard" replace />} />
  <Route path="dashboard" element={<AdminDashboard />} />
  <Route path="sessions" element={<Sessions />} /> {/* 👈 Add this line */}
</Routes>

>>>>>>> Stashed changes
  );
};

export default AdminRoutes; 