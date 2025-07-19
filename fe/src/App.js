import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SuccessPage from './pages/Success'; // ✅ Corrected path
import LandingPage from './pages/landing/LandingPage';
import Payment from "./pages/Payment";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
import PaymentSuccess from "./pages/PaymentSuccess";
// Coming Soon Component
import ComingSoon from './components/ComingSoon';
import ProtectedRoute from './components/ProtectedRoute';

// Route Components for other roles
import PatientRoutes from './routes/PatientRoutes';
import PsychiatristRoutes from './routes/PsychiatristRoutes';
import NurseRoutes from './routes/NurseRoutes';
import AdminRoutes from './routes/AdminRoutes';
import DoctorList from './pages/DoctorList';
import DoctorDetails from "./pages/DoctorDetails";
import NurseList from './pages/NurseList';
import NurseDetail from './pages/NurseDetail';

// Token refresh manager - initializes automatically on import
import './services/tokenRefreshManager';

// Token debugger for development
import './services/tokenDebugger';

import './App.css';

function App() {
  return (
    <Router>
      <div className="App ">
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <Routes>
          {/* Auth Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/nurses" element={<NurseList />} />
          <Route path="/nurse/:id" element={<NurseDetail />} />
          <Route path="/doctors" element={<DoctorList />} />
          <Route path="/doctor/:id" element={<DoctorDetails />} />
          <Route path="/success" element={<SuccessPage />} /> {/* ✅ Success route */}
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment/success" element={<Success />} />
          <Route path="/payment/cancel" element={<Cancel />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          {/* Protected role-based nested routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientRoutes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/psy/*"
            element={
              <ProtectedRoute allowedRoles={["psychiatrist"]}>
                <PsychiatristRoutes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/nurse/*"
            element={
              <ProtectedRoute allowedRoles={["nurse"]}>
                <NurseRoutes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminRoutes />
              </ProtectedRoute>
            }
          />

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
