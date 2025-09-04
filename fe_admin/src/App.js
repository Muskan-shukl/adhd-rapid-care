import React, { useEffect } from 'react';
import { toast } from "react-toastify";

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import SuccessPage from './pages/Success';
import Payment from "./pages/Payment";
import Success from "./pages/Success";
import Cancel from "./pages/Cancel";
import PaymentSuccess from "./pages/PaymentSuccess";
import ProtectedRoute from './components/ProtectedRoute';
import PaymentProtectedRoute from './components/PaymentProtectedRoute';
import ScrollToTop from './components/ScrollToTop';
import PatientRoutes from './routes/PatientRoutes';
import PsychiatristRoutes from './routes/PsychiatristRoutes';
import NurseRoutes from './routes/NurseRoutes';
import AdminRoutes from './routes/AdminRoutes';
import DoctorList from './pages/DoctorList';
import DoctorDetails from "./pages/DoctorDetails";
import NurseList from './pages/NurseList';
import NurseDetail from './pages/NurseDetail';
import MonthlyAssessment from './pages/MonthlyAssessment';
import MonthlyAssessmentSuccess from './pages/MonthlyAssessmentSuccess';
import MonthlyAssessmentResults from './pages/MonthlyAssessmentResults';
import ReschedulePaymentSuccess from './pages/ReschedulePaymentSuccess'


import OurNurses from './pages/OurNurses';
import Legal from './pages/Legal';
import NurseProfile from './pages/NurseProfile';
import PublicNurseList from './pages/nurse/NurseList';
import NotFound from './components/NotFound';
import Diagnosis from './components/Diagnosis';
// Token refresh manager - initializes automatically on import
import './services/tokenRefreshManager';
import './services/tokenDebugger';
import './App.css';
import CourseModule from './pages/course/CourseModule';
import CourseModuleAssement from './pages/course/CourseModuleAssement';
import SEOHeader from './components/SEOHeader';


function App() {
  return (
    <Router basename="/app">
      <div className="App">
        <ScrollToTop />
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
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/legal" element={<Legal />} />
          <Route path="/nurse/adhdcourse/:id" element={<CourseModule />} />
          <Route path="/nurse/assement/:id" element={<CourseModuleAssement />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
           

          {/* Payment Protected Routes */}
          <Route path="/nurses/list" element={
            <PaymentProtectedRoute>
              <NurseList />
            </PaymentProtectedRoute>
          } />
          <Route path="/nurses/details/:id" element={
            // <PaymentProtectedRoute>
              <NurseDetail />
            // </PaymentProtectedRoute>
          } />


          <Route path="/nurse-profile/:id"  element={
              <PaymentProtectedRoute>
                <NurseProfile />
              </PaymentProtectedRoute>
          }/>
          <Route path="/doctors" element={<DoctorList />} />
          <Route path="/doctor/:id" element={<DoctorDetails />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment/success" element={<Success />} />
          <Route path="/payment/cancel" element={<Cancel />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/reschedule/payment/success" element={<ReschedulePaymentSuccess />} />
          <Route path="/monthly-assessment/:sessionId" element={<MonthlyAssessment />} />
          <Route path="/monthly-assessment-success" element={<MonthlyAssessmentSuccess />} />
          <Route path="/monthly-assessment-result/:sessionId" element={<MonthlyAssessmentResults />} />
          {/* Protected Routes */}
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

          {/* Catch-all route */}
          <Route
            path="*"
            element={
              <NotFound/>
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
