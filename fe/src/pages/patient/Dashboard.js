import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { assessmentAPI, paymentAPI, sessionAPI, patientAPI, receiptAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';
import {  ExclamationCircleIcon } from '@heroicons/react/24/outline';
import {
  CalendarIcon,
  ClockIcon,
  VideoCameraIcon,
  CheckCircleIcon,
  CreditCardIcon,
} from "@heroicons/react/24/solid";
import moment from "moment";
import { isSessionJoinable, getSessionStatus, getTimeUntilSession, shouldShowJoinButton } from '../../utils/sessionTimeUtils';
import ReferralUpload from '../../components/ReferralUpload';
import Diagnosis from '../../components/Diagnosis';

const ProgressBar = ({ status }) => {
  const steps = [
    { label: "Paid Assessment" },
    { label: "Submitted Assessment" },
    { label: "Booked Consultation" },
    { label: "Final Diagnosis" },
  ];
  const stepStatus = [
    status.paidAssessment,
    status.submittedAssessment,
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

const YourJourney = () => (
  <div className="bg-white  rounded-2xl shadow-sm ">
    <div className="mb-6 md:mb-8">
      <h1 className="text-xl md:text-2xl font-semibold text-gray-800"> Your Journey</h1>
      <p className="text-gray-600 mt-2">
        A quick look at your ADHD care progress.
      </p>
    </div>

    <div className="flex items-center justify-between p-4">
      {/* Step 1 */}
      <div className="flex flex-col items-center text-center w-full">
        <div className="mb-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5 text-white" />
          </div>
        </div>
        <p className="text-xs font-medium text-gray-700">Paid Assessment</p>
      </div>

      <div className="flex-1 h-0.5 bg-blue-600"></div>

      {/* Step 2 */}
      <div className="flex flex-col items-center text-center w-full">
        <div className="mb-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
            <CheckCircleIcon className="w-5 h-5 text-white" />
          </div>
        </div>
        <p className="text-xs font-medium text-gray-700">Submitted Assessment</p>
      </div>

      <div className="flex-1 h-0.5 bg-blue-600"></div>

      {/* Step 3 (current step) */}
      <div className="flex flex-col items-center text-center w-full">
        <div className="mb-2">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">
            3
          </div>
        </div>
        <p className="text-xs font-medium text-blue-600">Booked Consultation</p>
      </div>

      <div className="flex-1 h-0.5 bg-gray-300"></div>

      {/* Step 4 */}
      <div className="flex flex-col items-center text-center w-full">
        <div className="mb-2">
          <div className="w-8 h-8 rounded-full bg-gray-300 text-gray-700 flex items-center justify-center text-sm font-semibold">
            4
          </div>
        </div>
        <p className="text-xs font-medium text-gray-500">Final Diagnosis</p>
      </div>
    </div>
  </div>
);

const NextAppointment = ({ session }) => {
  if (!session) return null;

  const sessionStatus = getSessionStatus(session);
  const isJoinable = isSessionJoinable(session);
  const timeUntilSession = getTimeUntilSession(session);

  // Don't show completed or cancelled sessions
  if (sessionStatus === 'completed' || sessionStatus === 'cancelled') {
    return null;
  }

  const sessionDate = session?.date ? moment(session.date) : null;
  const formattedDate = sessionDate
    ? sessionDate.format("dddd, MMMM D, YYYY")
    : "No date";

  const timeRange = session?.startTime && session?.endTime
    ? `${session.startTime} - ${session.endTime}`
    : "No time";

  // Check if timing would allow joining (ignoring referral status)
  const isTimingCorrect = () => {
    if (!session?.date || !session?.startTime) return false;

    const now = moment();
    const sessionStart = moment(`${session.date} ${session.startTime}`, ["YYYY-MM-DD HH:mm", "YYYY-MM-DD h:mm A"]);
    const sessionDate = moment(session.date);

    if (sessionDate.isSame(now, 'day')) {
      const diffToStart = sessionStart.diff(now, 'minutes');
      return diffToStart <= 10; // Within 10 minutes of start time
    }
    return false;
  };

  // Determine the status message
  const getStatusMessage = () => {
    const timingOk = isTimingCorrect();
    const canStart = session.canStartSession !== false;

    if (!timingOk) {
      return "Join button will be available 10 minutes before your appointment time.";
    } else if (!canStart) {
      return "⚠️ Your GP referral is pending verification by the doctor. You can join once it's verified.";
    } else {
      return "Ready to join! Click the button above.";
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-blue-500">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Next Appointment
          </h2>
          <div className="flex items-center text-gray-600 mt-2">
            <CalendarIcon className="w-5 h-5 mr-2 text-gray-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center text-gray-600 mt-1">
            <ClockIcon className="w-5 h-5 mr-2 text-gray-400" />
            <span>{timeRange}</span>
          </div>
          {timeUntilSession && (
            <div className="flex items-center text-gray-600 mt-1">
              <ClockIcon className="w-4 h-4 mr-2 text-gray-400" />
              <span className="text-sm">Starts in {timeUntilSession}</span>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-col items-center justify-between">
        {/* Referral pending warning */}
        {session.canStartSession === false && isTimingCorrect() && (
          <div className="w-full mb-2 p-2 bg-amber-50 border border-amber-200 rounded-md">
            <div className="flex items-start">
              <ExclamationCircleIcon className="w-4 h-4 text-amber-500 mr-2 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-700">
                <span className="font-medium">Referral Verification Pending</span>
                <p className="text-xs text-amber-600 mt-0.5 leading-tight">
                  Your doctor is reviewing your GP referral. You'll be able to join once verified.
                </p>
              </div>
            </div>
          </div>
        )}

        {session.zoomJoinUrl && (
          <a
            href={isJoinable ? session.zoomJoinUrl : undefined}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center w-full font-semibold py-3 px-6 rounded-lg mb-2 ${isJoinable ? 'bg-blue-600 text-white hover:bg-blue-700' : 'bg-gray-400 text-white cursor-not-allowed pointer-events-none'
              }`}
            tabIndex={0}
            aria-disabled={!isJoinable}
            onClick={e => {
              if (!isJoinable) e.preventDefault();
            }}
          >
            <VideoCameraIcon className="w-5 h-5 mr-2" />
            Join Zoom Meeting
          </a>
        )}
        <p className={`text-center text-xs mb-2 ${session.canStartSession === false && isTimingCorrect() ? 'text-amber-600 font-medium' : 'text-gray-400'}`}>
          {getStatusMessage()}
        </p>
        <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Reschedule
        </button>
      </div>
    </div>
  );
};

const AssessmentStatus = ({ assessmentData }) => {
  const navigate = useNavigate();

  const handleViewReport = () => {
    if (assessmentData && assessmentData._id) {
      navigate(`/assessment-results/${assessmentData._id}`);
    } else {
      navigate('/assessment');
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md ">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold text-gray-800">Assessment Status</h2>
        <span className="text-xs font-medium text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
          {assessmentData ? "Results Available" : "Not Started"}
        </span>
      </div>
      <p className="text-gray-600">
        {assessmentData
          ? "Your ADHD assessment has been submitted"
          : "Complete your ADHD assessment to get started"
        }
      </p>
      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-4 mb-2">
        <div
          className="bg-blue-600 h-1.5 rounded-full"
          style={{ width: assessmentData ? "100%" : "0%" }}
        ></div>
      </div>
      <button
        onClick={handleViewReport}
        className="text-sm font-medium text-blue-600 hover:underline cursor-pointer"
      >
        {assessmentData ? "View Assessment Report →" : "Take Assessment →"}
      </button>
    </div>
  );
};

const NextStep = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm ">
    <h2 className="text-lg font-semibold text-gray-800">Next Step</h2>
    <p className="text-gray-600 mt-1 mb-4">
      Schedule your next nurse session to continue your ADHD care journey.
    </p>
    <button className="w-full bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors">
      Schedule Nurse Session
    </button>
  </div>
);

const SubscriptionStatus = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm ">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">
      Subscription Status
    </h2>
    <div className="flex items-center mb-4">
      <span className="w-2 h-2 bg-blue-600 rounded-full mr-2"></span>
      <span className="font-semibold text-blue-700">Active</span>
    </div>
    <div className="space-y-2 text-sm text-gray-600">
      <div className="flex justify-between">
        <span>Next billing date</span>
        <span className="font-medium text-gray-800">July 15, 2024</span>
      </div>
      <div className="flex justify-between">
        <span>Plan</span>
        <span className="font-medium text-gray-800">Monthly Care Plan</span>
      </div>
    </div>
    <button className="mt-4 w-full bg-white border border-blue-600 text-blue-600 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors">
      Manage Plan
    </button>
  </div>
);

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

const DoctorDetails = ({ doctor, navigate, canBookSession }) => {
  if (!doctor) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-xl ">
        <div className="flex items-center mb-4">
          <div className="bg-gray-100 p-2 rounded-lg mr-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">Your Doctor</h2>
            <p className="text-sm text-gray-500">No doctor assigned yet</p>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          A psychiatrist will be assigned to you after your Session is booked.
        </p>
        {canBookSession && (
          <button
            onClick={() => navigate('/doctors')}
            className="w-full mt-4 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            Book Session
          </button>
        )}
      </div>
    );
  }

  const about = doctor.about || {};
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm">
      <div className="flex items-center mb-4">
        <div className="bg-blue-100 p-2 rounded-lg mr-3">
          <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Your Doctor</h2>
          <p className="text-sm text-gray-500">Assigned Psychiatrist</p>
        </div>
      </div>
      <div className="flex items-center space-x-3 mb-4">
        <img
          src={doctor.profileImage ? `https://adhdrapidcare-be.algofolks.com${doctor.profileImage}` : "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=100&q=80"}
          alt={doctor.name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div>
          <p className="font-medium text-gray-900">{doctor.name}</p>
          <p className="text-sm text-gray-600">{doctor.email}</p>
        </div>
      </div>
      {/* Experience */}
      {about.experience && (
        <div className="flex items-center mb-2 text-gray-700">
          <span className="mr-2">🕒</span>
          <span>{about.experience}</span>
        </div>
      )}

      {/* Areas of Expertise */}
      {about.areasOfExpertise && (
        <div className="mb-2">
          <div className="flex items-center text-gray-700 mb-1">
            <span className="mr-2">💡</span>
            <span className="font-semibold">Areas of Expertise</span>
          </div>
          <div className="text-sm text-gray-800 ml-6">{about.areasOfExpertise}</div>
        </div>
      )}
      {/* Book Session button only when assessment is submitted */}
      {canBookSession && (
        <button
          onClick={() => navigate('/doctors')}
          className="w-full mt-4 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          Book Session
        </button>
      )}
    </div>
  );
};

const RecentNotifications = ({ notifications }) => (
  <div className="bg-white p-6 rounded-2xl shadow-md ">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">
      Recent Notifications
    </h2>
    <div className="space-y-4">
      {(!notifications || notifications.length === 0) ? (
        <p className="text-gray-500">No notifications yet.</p>
      ) : (
        notifications.map((n, idx) => (
          <div className="flex items-start" key={idx}>
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              {n.type === 'appointment' && <CalendarIcon className="w-5 h-5 text-blue-600" />}
              {n.type === 'assessment' && <CheckCircleIcon className="w-5 h-5 text-blue-600" />}
              {n.type === 'payment' && <CreditCardIcon className="w-5 h-5 text-blue-600" />}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{n.title}</p>
              <p className="text-xs text-gray-500">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</p>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

const OfficialReceipts = ({ receipts }) => {
  const handleDownload = async (receipt) => {
    try {
      await receiptAPI.downloadOfficialReceiptPDF(receipt.id, receipt.pdfFilename);
    } catch (err) {
      console.error('Error downloading receipt:', err);
      alert('Failed to download receipt. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatCurrency = (amount, currency = 'AUD') => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Official Receipts
      </h2>
      <div className="space-y-4">
        {(!receipts || receipts.length === 0) ? (
          <div className="text-center py-6">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-sm">No official receipts available yet</p>
            <p className="text-gray-400 text-xs mt-1">Receipts will appear here after consultation completion</p>
          </div>
        ) : (
          receipts.map((receipt) => (
            <div key={receipt.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-800 text-sm">
                    Receipt #{receipt.receiptNumber}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Service Date: {formatDate(receipt.serviceDate)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900 text-sm">
                    {formatCurrency(receipt.amount, receipt.currency)}
                  </p>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    receipt.status === 'sent' 
                      ? 'bg-green-100 text-green-800'
                      : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {receipt.status === 'sent' ? 'Available' : 'Processing'}
                  </span>
                </div>
              </div>

              {receipt.rebateAmount && (
                <div className="mb-3">
                  <p className="text-xs text-blue-600">
                    Medicare Rebate: {formatCurrency(receipt.rebateAmount, receipt.currency)}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-500">
                  Issue Date: {formatDate(receipt.issueDate)}
                </p>

                {receipt.canDownload ? (
                  <button
                    onClick={() => handleDownload(receipt)}
                    className="flex items-center gap-1 bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download PDF
                  </button>
                ) : (
                  <button
                    disabled
                    className="flex items-center gap-1 bg-gray-300 text-gray-500 px-3 py-1 rounded text-xs cursor-not-allowed"
                  >
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Not Available
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Skeleton Loader Components
const ProgressBarSkeleton = () => (
  <div className="flex justify-between items-center bg-white rounded-xl p-6 shadow">
    {[...Array(4)].map((_, idx) => (
      <div key={idx} className="flex flex-col items-center flex-1">
        <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-20 animate-pulse"></div>
      </div>
    ))}
  </div>
);

const AssessmentStatusSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm">
    <div className="flex justify-between items-center mb-2">
      <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
      <div className="h-6 bg-gray-200 rounded w-24 animate-pulse"></div>
    </div>
    <div className="h-4 bg-gray-200 rounded w-64 animate-pulse mb-4"></div>
    <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
      <div className="bg-gray-300 h-1.5 rounded-full w-1/2 animate-pulse"></div>
    </div>
    <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
  </div>
);

const NextAppointmentSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-blue-500">
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <div className="h-6 bg-gray-200 rounded w-32 animate-pulse mb-2"></div>
        <div className="flex items-center mb-1">
          <div className="w-5 h-5 bg-gray-200 rounded mr-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="flex items-center">
          <div className="w-5 h-5 bg-gray-200 rounded mr-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
      </div>
      <div className="h-6 bg-gray-200 rounded w-16 animate-pulse"></div>
    </div>
    <div className="mt-4 flex items-center justify-between">
      <div className="h-12 bg-gray-200 rounded w-3/4 animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
    </div>
  </div>
);

const LatestPaymentSkeleton = () => (
  <div className="bg-white p-6 mt-5 rounded-2xl shadow-sm">
    <div className="h-6 bg-gray-200 rounded w-24 animate-pulse mb-4"></div>
    <div className="flex items-start">
      <div className="w-10 h-10 bg-gray-200 rounded-lg mr-4 animate-pulse"></div>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1">
          <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
        </div>
        <div className="h-3 bg-gray-200 rounded w-20 animate-pulse"></div>
      </div>
    </div>
    <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">
      <div className="h-3 bg-gray-200 rounded w-12 animate-pulse"></div>
      <div className="h-3 bg-gray-200 rounded w-16 animate-pulse"></div>
    </div>
  </div>
);

const RecentNotificationsSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm">
    <div className="h-6 bg-gray-200 rounded w-32 animate-pulse mb-4"></div>
    <div className="space-y-4">
      {[...Array(3)].map((_, idx) => (
        <div className="flex items-start" key={idx}>
          <div className="w-9 h-9 bg-gray-200 rounded-full mr-3 animate-pulse"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-32 animate-pulse mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-48 animate-pulse mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-24 animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const DoctorDetailsSkeleton = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm">
    <div className="flex items-center mb-4">
      <div className="w-9 h-9 bg-gray-200 rounded-lg mr-3 animate-pulse"></div>
      <div>
        <div className="h-6 bg-gray-200 rounded w-24 animate-pulse mb-1"></div>
        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
      </div>
    </div>
    <div className="space-y-3">
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
        <div>
          <div className="h-4 bg-gray-200 rounded w-20 animate-pulse mb-1"></div>
          <div className="h-3 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
      </div>
      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
    </div>
  </div>
);

const DashboardSkeleton = () => (
  <div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="h-8 bg-gray-200 rounded w-32 animate-pulse mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
        </div>
        <ProgressBarSkeleton />
        <AssessmentStatusSkeleton />
        {/* <NextAppointmentSkeleton /> */}
      </div>
      <div className="space-y-8">
        <DoctorDetailsSkeleton />
        <LatestPaymentSkeleton />
        <RecentNotificationsSkeleton />
      </div>
    </div>
  </div>
);

const PatientDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState({
    paidAssessment: false,
    submittedAssessment: false,
    bookedConsultation: false,
    finalDiagnosis: false,
  });
  const [assessmentData, setAssessmentData] = useState(null);
  const [latestPayment, setLatestPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [patientProfileId, setPatientProfileId] = useState(null);
  const [assignedDoctor, setAssignedDoctor] = useState(null);
  const [loadingDoctor, setLoadingDoctor] = useState(true);
  const [nextSession, setNextSession] = useState(null);
  const [referralStatus, setReferralStatus] = useState(null);
  const [showReferralSuccess, setShowReferralSuccess] = useState(false);
  const [officialReceipts, setOfficialReceipts] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Check for referral success message from location state
  useEffect(() => {
    if (location.state?.referralSuccess) {
      setShowReferralSuccess(true);
      // Clear the state to prevent showing it again
      window.history.replaceState({}, document.title);
      // Hide the message after 5 seconds
      setTimeout(() => setShowReferralSuccess(false), 5000);
    }
  }, [location.state]);

  useEffect(() => {
    async function fetchStatus() {
      setLoading(true);
      setLoadingProfile(true);
      try {
        // Get current user
        const currentUser = tokenManager.getUser();
        const userId = currentUser?._id || currentUser?.id;
        const userName = currentUser?.name;

        // 0. Fetch Patient Profile First
        try {
          const profileResponse = await patientAPI.getMyProfile();
        
          setPatientProfile(profileResponse);
          console.log('Patient profile:', profileResponse);
        } catch (e) {
          console.log('Error fetching patient profile:', e);
          setPatientProfile(null);
        }

        // 1. Check Referral Status
        let referralSubmitted = false;
        try {
          const referralResponse = await patientAPI.getReferralStatus();
          setReferralStatus(referralResponse);
          if (referralResponse && referralResponse.hasReferral) {
            referralSubmitted = true;
          }
        } catch (e) {
          console.log('No referral found or error fetching referral status:', e);
          setReferralStatus(null);
        }

        // 1. Paid Assessment
        let paidAssessment = false;
        try {
          const payment = await paymentAPI.getLatestPaymentForPatient(userId);
          if (payment && payment.status === 'completed') {
            paidAssessment = true;
          }
          setLatestPayment(payment);
        } catch (e) {
          setLatestPayment(null);
        }

        // 2. Submitted Assessment
        let submittedAssessment = false;
        let assessment = null;
        try {
          const assessmentRes = await assessmentAPI.getAssessmentByPatientId(userId);
          assessment = assessmentRes.assessment || (assessmentRes.data && assessmentRes.data.assessments && assessmentRes.data.assessments[0]);
          if (assessment && !assessment._id && assessment.id) {
            assessment._id = assessment.id;
          }
          setAssessmentData(assessment);
          if (assessment && assessment.status === 'submitted') {
            submittedAssessment = true;
          }
        } catch (e) {}

        // 3. Booked Consultation & Next Session
        let bookedConsultation = false;
        let nextSessionObj = null;
        try {
          const sessions = await patientAPI.getSessions(userId);
          if (sessions && sessions.length > 0) {
            bookedConsultation = true;
            const now = moment();
            // More robust filter for future sessions
            const futureSessions = sessions.filter(s => {
              const end = moment(`${s.date} ${s.endTime}`, ["YYYY-MM-DD h:mm A", "YYYY-MM-DD hh:mm A"]);
              return end.isValid() && end.isAfter(now) && s.status !== 'completed' && s.status !== 'cancelled';
            });
            console.log("Future sessions:", futureSessions); // Debugging
            nextSessionObj = futureSessions.sort((a, b) =>
              moment(`${a.date} ${a.startTime}`, ["YYYY-MM-DD h:mm A", "YYYY-MM-DD hh:mm A"]).diff(
                moment(`${b.date} ${b.startTime}`, ["YYYY-MM-DD h:mm A", "YYYY-MM-DD hh:mm A"])
              )
            )[0] || null;
            console.log("Next session object:", nextSessionObj); // Debugging
          }
          setNextSession(nextSessionObj);
        } catch (e) {
          setNextSession(null);
        }

        // 4. Final Diagnosis (placeholder)
        let finalDiagnosis = false; // Update if you have diagnosis logic

        // Fetch notifications
        try {
          const data = await patientAPI.getNotifications(userId);
          setNotifications(data);
        } catch (e) {
          setNotifications([]);
        }

        // Fetch assigned psychiatrist
        try {
          const doctorData = await patientAPI.getAssignedPsychiatrist(userId);
          setAssignedDoctor(doctorData.assignedPsychiatrist);
        } catch (e) {
          console.log('No psychiatrist assigned yet or error fetching:', e);
          setAssignedDoctor(null);
        } finally {
          setLoadingDoctor(false);
        }

        // Fetch official receipts
        try {
          const receiptsData = await receiptAPI.getPatientOfficialReceipts();
          if (receiptsData.success) {
            setOfficialReceipts(receiptsData.receipts || []);
          }
        } catch (e) {
          console.log('Error fetching official receipts:', e);
          setOfficialReceipts([]);
        }
        setStatus({ paidAssessment, submittedAssessment, bookedConsultation, finalDiagnosis });
      } catch (e) {
        setStatus({ paidAssessment: false, submittedAssessment: false, bookedConsultation: false, finalDiagnosis: false });
        setLatestPayment(null);
        setLoadingDoctor(false);
              } finally {
          setLoading(false);
          setLoadingProfile(false);
        }
      }
      fetchStatus();
    }, []);

  // Real-time updates for session status
  useEffect(() => {
    const interval = setInterval(() => {
      // Force re-render to update join button status
      setNextSession(prev => prev ? { ...prev } : null);
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  if (loading || loadingProfile) return <DashboardSkeleton />;

  // Handle referral success message and redirect to assessment
  const handleReferralSuccess = (uploadedReferral) => {
    console.log('Referral uploaded successfully:', uploadedReferral);
    navigate('/assessment', {
      state: {
        referralSuccess: true,
        message: 'Referral submitted successfully! Please complete your assessment below.'
      }
    });
  };
  const handleDiagnosisSuccess = (uploadedDiagnosis) => {
    console.log('Diagnosis uploaded successfully:', uploadedDiagnosis);
    navigate('/dashboard', {
      state: {
        referralSuccess: true,
        message: 'Diagnosis submitted successfully!'
      }
    });
  };
  // Show Diagnosis component if referral not submitted
  //   if (!referralStatus || !referralStatus.hasReferral) {
  //     return (
  //       <div className="min-h-screen flex flex-col items-center justify-center py-10">
  //         <div className="w-full max-w-4xl">
  //           <div className="mb-8 text-center">
  //             <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Welcome to Your ADHD Care Journey</h1>
  //             <p className="text-gray-600">Let's start by completing your diagnosis information to begin your assessment.</p>
  //           </div>

  //           {/* Progress Steps */}
  //           <div className="flex items-center justify-center mb-8">
  //             <div className="flex items-center space-x-8">
  //               {/* <div className="flex flex-col items-center">
  //                 <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1">1</div>
  //                 <span className="text-xs font-semibold text-blue-700">Upload Referral</span>
  //               </div>
  //               <div className="w-8 h-0.5 bg-gray-300" />
  //               <div className="flex flex-col items-center">
  //                 <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center font-bold mb-1">2</div>
  //                 <span className="text-xs font-semibold text-gray-400">Complete Assessment</span>
  //               </div>
  //               <div className="w-8 h-0.5 bg-gray-300" /> */}
  //               <div className="flex flex-col items-center">
  //                 <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1">1</div>
  //                 <span className="text-xs font-semibold text-blue-700">Diagnosis info</span>
  //               </div>
  //               <div className="w-8 h-0.5 bg-gray-300" />
  //               <div className="flex flex-col items-center">
  //                 <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center font-bold mb-1">2</div>
  //                 <span className="text-xs font-semibold text-gray-400">Book Consultation</span>
  //               </div>
  //             </div>
  //           </div>

  //           {/* Referral Upload Component */}
  //           <ReferralUpload 
  //             onUploadSuccess={handleReferralSuccess}
  //             showStatus={false}
  // />
  //           <div className="mt-8 text-center text-xs text-gray-400">
  //             <span>Need help? Contact our support team</span>
  //           </div>
  //         </div>
  //       </div>
  //     );
  //   }

  // Show assessment form if assessment not submitted
  // if (!status.submittedAssessment) {
  //   return (
  //     <div className="min-h-screen flex flex-col items-center justify-center py-10">
  //       {/* Success Message for Referral */}
  //       {showReferralSuccess && (
  //         <div className="fixed top-4 right-4 z-50">
  //           <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded shadow-lg flex items-center">
  //             <CheckCircleIcon className="w-5 h-5 mr-2" />
  //             <span className="font-medium">Referral submitted successfully!</span>
  //           </div>
  //         </div>
  //       )}

  //       <div className="w-full max-w-xl bg-white rounded-2xl shadow-md p-8 mb-8">
  //         <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 text-center">Complete Your ADHD Assessment</h1>
  //         <div className="flex items-center justify-center mb-6">
  //           <div className="flex items-center space-x-8">
  //             <div className="flex flex-col items-center">
  //               <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center mb-1">
  //                 <CheckCircleIcon className="w-5 h-5" />
  //               </div>
  //               <span className="text-xs font-semibold text-green-700">Referral Uploaded</span>
  //             </div>
  //             <div className="w-8 h-0.5 bg-green-600" />
  //             <div className="flex flex-col items-center">
  //               <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1">2</div>
  //               <span className="text-xs font-semibold text-blue-700">Complete Assessment</span>
  //             </div>
  //             <div className="w-8 h-0.5 bg-gray-300" />
  //             <div className="flex flex-col items-center">
  //               <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center font-bold mb-1">3</div>
  //               <span className="text-xs font-semibold text-gray-400">Book Consultation</span>
  //             </div>
  //           </div>
  //         </div>
  //         <h2 className="text-lg font-semibold text-gray-800 text-center mb-2">Complete Your Assessment</h2>
  //         <p className="text-gray-600 text-center mb-6">Now that your referral is submitted, let's complete your comprehensive ADHD assessment.</p>
  //         <div className="flex flex-col items-center">
  //           <button
  //             onClick={() => navigate('/assessment')}
  //             className="w-full bg-blue-600 text-white font-semibold py-3 rounded-lg hover:bg-blue-700 transition mb-2"
  //           >
  //             Start Your ADHD Assessment
  //           </button>
  //           <div className="flex items-center justify-center mt-1">
  //             <svg className="w-4 h-4 text-gray-400 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
  //             <span className="text-xs text-gray-500">Your progress automatically saves</span>
  //           </div>
  //         </div>
  //       </div>
  //       <div className="w-full max-w-2xl bg-white rounded-2xl shadow p-6 flex flex-col md:flex-row items-center justify-between gap-4 opacity-70">
  //         <div className="flex-1 flex flex-col items-center text-center">
  //           <div className="text-3xl mb-2">👨‍⚕️</div>
  //           <div className="font-semibold">Your Doctor</div>
  //           <div className="text-xs text-gray-500">Available after assessment completion</div>
  //         </div>
  //         <div className="flex-1 flex flex-col items-center text-center">
  //           <div className="text-3xl mb-2">🔔</div>
  //           <div className="font-semibold">Recent Notifications</div>
  //           <div className="text-xs text-gray-500">Available after assessment completion</div>
  //         </div>
  //         <div className="flex-1 flex flex-col items-center text-center">
  //           <div className="text-3xl mb-2">🩺</div>
  //           <div className="font-semibold">Treatment Journey</div>
  //           <div className="text-xs text-gray-500">Available after assessment completion</div>
  //         </div>
  //       </div>
  //       <div className="mt-8 text-center text-xs text-gray-400">
  //         <span>Need help? Contact our support team</span>
  //       </div>
  //     </div>
  //   );
  // }

  // Show Diagnosis component if care plan onboarding is not completed
  if (patientProfile && patientProfile.care_plan_onboarding_completed === false) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-10">
        <div className="w-full max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Welcome to Your ADHD Care Journey</h1>
            <p className="text-gray-600">Let's start by completing your diagnosis information to begin your assessment.</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-8">
              {/* <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1">1</div>
                <span className="text-xs font-semibold text-blue-700">Upload Referral</span>
              </div>
              <div className="w-8 h-0.5 bg-gray-300" />
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center font-bold mb-1">2</div>
                <span className="text-xs font-semibold text-gray-400">Complete Assessment</span>
              </div>
              <div className="w-8 h-0.5 bg-gray-300" /> */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold mb-1">1</div>
                <span className="text-xs font-semibold text-blue-700">Diagnosis info</span>
              </div>
              <div className="w-8 h-0.5 bg-gray-300" />
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-400 flex items-center justify-center font-bold mb-1">2</div>
                <span className="text-xs font-semibold text-gray-400">Book Consultation</span>
              </div>
            </div>
          </div>
          {/* Diagnosis Component */}
          <Diagnosis
            onUploadSuccess={handleDiagnosisSuccess}
            showStatus={false} />
          <div className="mt-8 text-center text-xs text-gray-400">
            <span>Need help? Contact our support team</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Your Journey</h1>
            <p className="text-gray-600 mt-2">A quick look at your ADHD care progress.</p>
          </div>
          <ProgressBar status={status} />
          <AssessmentStatus assessmentData={assessmentData} />
          {nextSession && <NextAppointment session={nextSession} />}
          <OfficialReceipts receipts={officialReceipts} />
          {/* <NextStep /> */}
        </div>
        <div className="space-y-8">
          {/* <SubscriptionStatus /> */}
          <LatestPayment payment={latestPayment} />
          <DoctorDetails doctor={assignedDoctor} navigate={navigate} canBookSession={status.submittedAssessment && !nextSession} />

          <RecentNotifications notifications={notifications} />
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
