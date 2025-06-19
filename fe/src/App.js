import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';



// Route Components for other roles
import PatientRoutes from './routes/PatientRoutes';
import PsychiatristRoutes from './routes/PsychiatristRoutes';
import NurseRoutes from './routes/NurseRoutes';
import AdminRoutes from './routes/AdminRoutes';

import './App.css';

function App() {
  return (
    <Router>
      <div className="App ">
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          
          
          {/* Other role-based nested routes */}
          <Route path="/*" element={<PatientRoutes />} />
          <Route path="/psy/*" element={<PsychiatristRoutes />} />
          <Route path="/nurse/*" element={<NurseRoutes />} />
          <Route path="/admin/*" element={<AdminRoutes />} />
          
       
          
          {/* Logout Route */}
          <Route path="/logout" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
