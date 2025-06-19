import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Admin Components
import AdminDashboard from '../pages/admin/Dashboard';
import AdminUser from '../pages/admin/Users';
import Sessions from '../pages/admin/Sessions';
import Payments from '../pages/admin/Payments';
import AdminAudit from '../pages/admin/AuditLogs';
import Reports from '../pages/admin/Reports';
import AdminSettings from '../pages/admin/Settings';

// Nurse Components
 // ✅

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Admin Routes */}
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<AdminDashboard />} />
      <Route path="users" element={<AdminUser />} />
      <Route path="sessions" element={<Sessions />} />
      <Route path="payments" element={<Payments />} />
      <Route path="audit-logs" element={<AdminAudit />} />
      <Route path="reports" element={<Reports />} />
      <Route path="settings" element={<AdminSettings />} />

      {/* Nurse Route */}
     
    </Routes>
  );
};

export default AdminRoutes;
