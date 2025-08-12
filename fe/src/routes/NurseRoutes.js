import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../pages/nurse/Layout';

import NurseDashboard from '../pages/nurse/Dashboard';
import NurseSettings from '../pages/nurse/Settings';
import NurseCalendar from '../pages/nurse/Calendar';
import Sessions from '../pages/nurse/Sessions';
import Patients from '../pages/nurse/Patients';
import ADHACourse from '../pages/nurse/ADHACourse';
import ComingSoon from '../components/ComingSoon';

const NurseRoutes = () => {
  // Debug once: check any undefined
  // console.log({ ADHACourse, Layout, NurseDashboard, NurseSettings, NurseCalendar, Sessions, ComingSoon });

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<NurseDashboard />} />
        <Route path="settings" element={<NurseSettings />} />
        <Route path="calendar" element={<NurseCalendar />} />
        <Route path="sessions" element={<Sessions />} />
        <Route path="patients" element={<Patients />} />
       <Route path="*" element={<ComingSoon 
             title="Coming Soon"
             subtitle="Nurse feature under development"
             description="This nurse feature is currently being developed. Please check back soon for updates!"
           />} />
    </Routes>
        <Route path="adhacourse" element={<ADHACourse />} />
        <Route
          path="*"
          element={
            <ComingSoon
              title="Coming Soon"
              subtitle="Nurse feature under development"
              description="This nurse feature is currently being developed. Please check back soon for updates!"
            />
          }
        />
      </Routes>
    </Layout>
  );
};

export default NurseRoutes;
