import React from "react";

import {
  CalendarIcon,
  ClockIcon,
  VideoCameraIcon,
  CheckCircleIcon,
  CreditCardIcon,
} from "@heroicons/react/24/solid";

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

const NextAppointment = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-blue-500">
    <div className="flex justify-between items-start">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Next Appointment
        </h2>
        <div className="flex items-center text-gray-600 mt-2">
          <CalendarIcon className="w-5 h-5 mr-2 text-gray-400" />
          <span>Thursday, July 12, 2024</span>
        </div>
        <div className="flex items-center text-gray-600 mt-1">
          <ClockIcon className="w-5 h-5 mr-2 text-gray-400" />
          <span>10:00 AM - 11:00 AM</span>
        </div>
      </div>
      <div className="text-xs font-medium text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
        In 2 days
      </div>
    </div>
    <div className="mt-4 flex items-center justify-between">
      <button className="flex items-center justify-center bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors w-full mr-4">
        <VideoCameraIcon className="w-5 h-5 mr-2" />
        Join Zoom Meeting
      </button>
      <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
        Reschedule
      </button>
    </div>
  </div>
);

const AssessmentStatus = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm ">
    <div className="flex justify-between items-center mb-2">
      <h2 className="text-lg font-semibold text-gray-800">Assessment Status</h2>
      <span className="text-xs font-medium text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
        Results Available
      </span>
    </div>
    <p className="text-gray-600">Your ADHD assessment has been submitted</p>
    <div className="w-full bg-gray-200 rounded-full h-1.5 mt-4 mb-2">
      <div
        className="bg-blue-600 h-1.5 rounded-full"
        style={{ width: "100%" }}
      ></div>
    </div>
    <a href="#" className="text-sm font-medium text-blue-600 hover:underline">
      View Assessment Report →
    </a>
  </div>
);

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

const LatestPayment = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm ">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">Latest Payment</h2>
    <div className="flex items-start">
      <div className="bg-gray-100 p-2 rounded-lg mr-4">
        <CreditCardIcon className="w-6 h-6 text-gray-500" />
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-center">
          <p className="font-medium text-gray-800">Assessment Payment</p>
          <p className="font-bold text-gray-900">$199.00</p>
        </div>
        <p className="text-sm text-gray-500">June 15, 2024</p>
      </div>
    </div>
    <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center text-sm">
      <span className="text-gray-600">Payment Method</span>
      <span className="font-medium text-gray-800">**** 4242</span>
    </div>
  </div>
);

const RecentNotifications = () => (
  <div className="bg-white p-6 rounded-2xl shadow-sm ">
    <h2 className="text-lg font-semibold text-gray-800 mb-4">
      Recent Notifications
    </h2>
    <div className="space-y-4">
      <div className="flex items-start">
        <div className="bg-blue-100 p-2 rounded-full mr-3">
          <CalendarIcon className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800">
            Upcoming Appointment
          </p>
          <p className="text-xs text-gray-500">
            Your consultation is tomorrow at 10:00 AM
          </p>
          <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
        </div>
      </div>
      <div className="flex items-start">
        <div className="bg-blue-100 p-2 rounded-full mr-3">
          <CheckCircleIcon className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800">
            Assessment Complete
          </p>
          <p className="text-xs text-gray-500">
            Your ADHD assessment has been submitted
          </p>
          <p className="text-xs text-gray-400 mt-1">1 day ago</p>
        </div>
      </div>
      <div className="flex items-start">
        <div className="bg-blue-100 p-2 rounded-full mr-3">
          <CreditCardIcon className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <p className="text-sm font-medium text-gray-800">
            Payment Successful
          </p>
          <p className="text-xs text-gray-500">
            Your payment for the assessment was processed
          </p>
          <p className="text-xs text-gray-400 mt-1">2 days ago</p>
        </div>
      </div>
    </div>
  </div>
);

const PatientDashboard = () => {
  return (
    <div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h1 className="text-xl md:text-2xl font-semibold text-gray-800">Your Journey</h1>
            <p className="text-gray-600 mt-2">A quick look at your ADHD care progress.</p>
          </div>
          <AssessmentStatus />
          <div className="bg-white rounded-2xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col items-center text-center w-full">
                <div className="mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <CheckCircleIcon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-xs font-medium text-gray-700">Paid Assessment</p>
              </div>
              <div className="flex-1 h-0.5 bg-blue-600"></div>
              <div className="flex flex-col items-center text-center w-full">
                <div className="mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
                    <CheckCircleIcon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-xs font-medium text-gray-700">Submitted Assessment</p>
              </div>
              <div className="flex-1 h-0.5 bg-blue-600"></div>
              <div className="flex flex-col items-center text-center w-full">
                <div className="mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-semibold">
                    3
                  </div>
                </div>
                <p className="text-xs font-medium text-blue-600">Booked Consultation</p>
              </div>
              <div className="flex-1 h-0.5 bg-gray-300"></div>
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
          <NextAppointment />
          <NextStep />
        </div>
        <div className="space-y-8">
          <SubscriptionStatus />
          <LatestPayment />
          <RecentNotifications />
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
