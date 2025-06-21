import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Patient Components
import PatientDashboard from "../pages/patient/Dashboard";
import Assessment from "../pages/patient/Assessment";
import Appointments from "../pages/patient/Appointments";
import Prescriptions from "../pages/patient/Prescriptions";
import Progress from "../pages/patient/Progress";
import Profile from "../pages/patient/Profile";

// Coming Soon Component
import ComingSoon from "../components/ComingSoon";

const PatientRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PatientDashboard />} />
      <Route path="assessment" element={<Assessment />} />
      <Route path="appointments" element={<Appointments />} />
      <Route path="prescriptions" element={<Prescriptions />} />
      <Route path="progress" element={<Progress />} />
      <Route path="profile" element={<Profile />} />

      {/* Catch-all route for unimplemented patient pages */}
      <Route
        path="*"
        element={
          <ComingSoon
            title="Coming Soon"
            subtitle="Patient feature under development"
            description="This patient feature is currently being developed. Please check back soon for updates!"
          />
        }
      />
    </Routes>
  );
};

export default PatientRoutes;
