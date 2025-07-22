import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { patientAPI, paymentAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';
import { CheckCircleIcon, ExclamationCircleIcon, CreditCardIcon } from '@heroicons/react/24/solid';
import { CalendarIcon } from '@heroicons/react/24/outline';

const ProgressBar = ({ status }) => {
  const steps = [
    { label: "Paid Assessment" },
    { label: "Diagnosis Info" },
    { label: "Booked Consultation" },
    { label: "Final Diagnosis" },
  ];
  const stepStatus = [
    status.paidAssessment,
    status.diagnosisSubmitted,
    status.bookedConsultation,
    status.finalDiagnosis,
  ];

  return (
    <div className="flex justify-between items-center bg-white rounded-xl p-6 shadow">
      {steps.map((step, idx) => {
        let state = "pending";
        if (stepStatus[idx]) state = "done";
        else if (stepStatus.slice(0, idx).every(Boolean)) state = "active";
        return (
          <div key={step.label} className="flex flex-col items-center flex-1">
            <div
              className={`w-10 h-10 flex items-center justify-center rounded-full mb-2
                ${state === "done" ? "bg-blue-600 text-white" : ""}
                ${state === "active" ? "bg-blue-100 text-blue-600" : ""}
                ${state === "pending" ? "bg-gray-200 text-gray-500" : ""}
              `}
            >
              {state === "done" ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <span className="font-bold">{idx + 1}</span>
              )}
            </div>
            <span
              className={`text-sm ${state === "active" ? "text-blue-600 font-semibold" : "text-gray-700"}`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const DiagnosisStatus = ({ diagnosisData }) => {
  const navigate = useNavigate();

  const handleViewDiagnosis = () => {
    navigate('/diagnosis');
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold text-gray-800">Diagnosis Status</h2>
        <span className="text-xs font-medium text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
          {diagnosisData ? "Submitted" : "Not Started"}
        </span>
      </div>
      <p className="text-gray-600">
        {diagnosisData
          ? "Your ADHD diagnosis information has been submitted"
          : "Submit your ADHD diagnosis information to get started"}
      </p>
      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-4 mb-2">
        <div
          className="bg-blue-600 h-1.5 rounded-full"
          style={{ width: diagnosisData ? "100%" : "0%" }}
        ></div>
      </div>
      <button
        onClick={handleViewDiagnosis}
        className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
      >
        {diagnosisData ? "View Diagnosis Info →" : "Submit Diagnosis Info →"}
      </button>
    </div>
  );
};

const NurseDetails = ({ nurse, navigate, canBookSession }) => {
  if (!nurse) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-xl">
        <div className="flex items-center mb-4">
          <div className="bg-gray-100 p-2 rounded-lg mr-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Your Care Nurse</h2>
            <p className="text-sm text-gray-500">No nurse assigned yet</p>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          A care nurse will be assigned to you after your diagnosis information is submitted.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm">
      <div className="flex items-center mb-4">
        <div className="bg-blue-100 p-2 rounded-lg mr-3">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Your Care Nurse</h2>
          <p className="text-sm text-gray-500">ADHD Care Specialist</p>
        </div>
      </div>
      <div className="flex items-center space-x-3 mb-4">
        <img
          src={nurse.profileImage ? `https://adhdrapidcare-be.algofolks.com${nurse.profileImage}` : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80"}
          alt={nurse.name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div>
          <p className="font-medium text-gray-900">{nurse.name}</p>
          <p className="text-sm text-gray-600">{nurse.email}</p>
        </div>
      </div>
      {canBookSession && (
        <button
          onClick={() => navigate('/monthly-assessment')}
          className="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Complete Monthly Check-in
        </button>
      )}
    </div>
  );
};

const NextAppointment = ({ session }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Next Appointment</h2>
      <div className="flex items-center space-x-4">
        <div className="bg-blue-100 p-3 rounded-lg">
          <CalendarIcon className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{session.date}</p>
          <p className="text-sm text-gray-600">{session.startTime} - {session.endTime}</p>
        </div>
      </div>
    </div>
  );
};

const RecentNotifications = ({ notifications }) => {
  if (!notifications || notifications.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Notifications</h2>
        <p className="text-gray-500 text-center">No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Notifications</h2>
      <div className="space-y-4">
        {notifications.map((notification, index) => (
          <div key={index} className="flex items-start space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{notification.title}</p>
              <p className="text-xs text-gray-500">{notification.message}</p>
              <p className="text-xs text-gray-400 mt-1">{notification.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const OfficialReceipts = ({ receipts }) => {
  if (!receipts || receipts.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Official Receipts</h2>
      <div className="space-y-4">
        {receipts.map((receipt) => (
          <div key={receipt._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-100 p-2 rounded-lg">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">{receipt.receiptNumber}</p>
                <p className="text-sm text-gray-500">{new Date(receipt.serviceDate).toLocaleDateString()}</p>
              </div>
            </div>
            <a
              href={receipt.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 font-medium text-sm"
            >
              Download →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

const LatestPayment = ({ payment }) => {
  if (!payment) {
    return (
      <div className="bg-gray-50 mt-5 p-6 rounded-2xl shadow-sm border border-dashed border-gray-300 text-center">
        <ExclamationCircleIcon className="w-10 h-10 text-gray-400 mx-auto mb-2" />
        <h3 className="text-md font-semibold text-gray-700">No payments yet</h3>
        <p className="text-sm text-gray-500 mt-1">
          Your latest payment will appear here once it's completed.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 mt-5 rounded-2xl shadow-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Latest Payment</h2>
      <div className="flex items-start">
        <div className="bg-gray-100 p-2 rounded-lg mr-4">
          <CreditCardIcon className="w-6 h-6 text-gray-500" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center">
            <p className="font-medium text-gray-800">Assessment Payment</p>
            <p className="font-bold text-gray-900">
              {(payment.amountCents / 100).toLocaleString(undefined, {
                style: 'currency',
                currency: payment.currency ? payment.currency.toUpperCase() : 'AUD'
              })}
            </p>
          </div>
          <p className="text-sm text-gray-500">
            {new Date(payment.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center text-sm">
        <span className="text-gray-600">Status</span>
        <span className="font-medium text-gray-800">{payment.status}</span>
      </div>
    </div>
  );
};

const DashboardSkeleton = () => (
  <div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="h-8 bg-gray-200 rounded w-32 animate-pulse mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <div className="h-6 bg-gray-200 rounded w-48 animate-pulse mb-4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
          </div>
        </div>
      </div>
      <div className="space-y-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm">
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const PatientDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState({
    paidAssessment: false,
    diagnosisSubmitted: false,
    bookedConsultation: false,
    finalDiagnosis: false,
  });
  const [diagnosisData, setDiagnosisData] = useState(null);
  const [assignedNurse, setAssignedNurse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);
  const [nextSession, setNextSession] = useState(null);
  const [officialReceipts, setOfficialReceipts] = useState([]);
  const [latestPayment, setLatestPayment] = useState(null);

  useEffect(() => {
    async function fetchStatus() {
      setLoading(true);
      setLoadingProfile(true);
      try {
        const currentUser = tokenManager.getUser();
        const userId = currentUser?._id || currentUser?.id;

        // Fetch patient profile and diagnosis data
        try {
          const profileResponse = await patientAPI.getMyProfile();
          setPatientProfile(profileResponse);

          // Check diagnosis status
          if (profileResponse.diagnosisHistory) {
            setDiagnosisData(profileResponse.diagnosisHistory);
            setStatus(prev => ({ ...prev, diagnosisSubmitted: true }));
          }

          // Get assigned nurse
          try {
            const nurseResponse = await patientAPI.getAssignedNurse(userId);
            if (nurseResponse.success) {
              setAssignedNurse(nurseResponse.nurse);
            }
          } catch (e) {
            console.error('Error fetching nurse details:', e);
          }

        } catch (e) {
          console.error('Error fetching patient profile:', e);
        }

        // Check payment status
        let paidAssessment = false;
        try {
          const payment = await paymentAPI.getLatestPaymentForPatient(userId);
          if (payment && payment.status === 'completed') {
            paidAssessment = true;
          }
          setLatestPayment(payment);
        } catch (e) {
          console.error('Error fetching payment:', e);
          setLatestPayment(null);
        }

        // Check consultation status
        let bookedConsultation = false;
        let nextSessionObj = null;
        try {
          const sessions = await patientAPI.getSessions(userId);
          if (sessions && sessions.length > 0) {
            bookedConsultation = true;
            const now = new Date();
            const futureSessions = sessions.filter(s => new Date(s.date) > now);
            nextSessionObj = futureSessions[0];
          }
          setNextSession(nextSessionObj);
        } catch (e) {
          console.error('Error fetching sessions:', e);
        }

        // Get notifications
        try {
          const notificationsResponse = await patientAPI.getNotifications(userId);
          setNotifications(notificationsResponse?.notifications || []);
        } catch (e) {
          console.error('Error fetching notifications:', e);
          setNotifications([]);
        }

        // Get official receipts
        try {
          const receiptsResponse = await patientAPI.getOfficialReceipts(userId);
          setOfficialReceipts(receiptsResponse);
        } catch (e) {
          console.error('Error fetching receipts:', e);
        }

        setStatus(prev => ({
          ...prev,
          paidAssessment,
          bookedConsultation,
        }));

      } catch (e) {
        console.error('Error fetching dashboard data:', e);
      } finally {
        setLoading(false);
        setLoadingProfile(false);
      }
    }
    fetchStatus();
  }, []);

  if (loading || loadingProfile) return <DashboardSkeleton />;

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Your Journey</h1>
            <p className="text-gray-600 mt-2">Track your ADHD care progress.</p>
          </div>
          <ProgressBar status={status} />
          <DiagnosisStatus diagnosisData={diagnosisData} />
          {nextSession && <NextAppointment session={nextSession} />}
          <OfficialReceipts receipts={officialReceipts} />
        </div>
        <div className="space-y-8">
          <LatestPayment payment={latestPayment} />
          <NurseDetails 
            nurse={assignedNurse} 
            navigate={navigate} 
            canBookSession={status.diagnosisSubmitted} 
          />
          <RecentNotifications notifications={notifications} />
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
