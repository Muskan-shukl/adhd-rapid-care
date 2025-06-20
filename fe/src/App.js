import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
// import LandingPage from './pages/landing/LandingPage';

// Coming Soon Component
import ComingSoon from './components/ComingSoon';

// Route Components for other roles
import PatientRoutes from './routes/PatientRoutes';
import PsychiatristRoutes from './routes/PsychiatristRoutes';
import NurseRoutes from './routes/NurseRoutes';
import AdminRoutes from './routes/AdminRoutes';
import DoctorList from './pages/DoctorList';

import './App.css';

function App() {
  return (
    <Router>
      <div className="App ">
        <Routes>
          {/* Auth Routes */}
          {/* <Route path="/" element={<LandingPage />} /> */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path='/doctor_list' element={<DoctorList />}/>

          {/* Other role-based nested routes */}
          <Route path="/*" element={<PatientRoutes />} />
          <Route path="/psy/*" element={<PsychiatristRoutes />} />
          <Route path="/nurse/*" element={<NurseRoutes />} />
          <Route path="/admin/*" element={<AdminRoutes />} />

          {/* Logout Route */}
          <Route path="/logout" element={<Navigate to="/login" replace />} />

          {/* Catch-all route for any unmatched paths */}
          <Route
            path="*"
            element={
              <ComingSoon
                title="Page Not Found"
                subtitle="This page doesn't exist yet"
                description="The page you're looking for is either under development or doesn't exist. Please check the URL or navigate back to a valid section."
              />
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
