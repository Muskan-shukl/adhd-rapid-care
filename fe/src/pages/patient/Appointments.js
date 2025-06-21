import React, { useState } from "react";
import Layout from "./Layout";

const Appointments = () => {
  const [selectedTab, setSelectedTab] = useState("upcoming");

  const appointments = [
    {
      id: 1,
      date: "2024-12-20",
      time: "14:30",
      doctor: "Dr. Sarah Wilson",
      type: "Follow-up Session",
      status: "confirmed",
      duration: "45 minutes",
      notes: "Discuss medication effectiveness and any side effects",
    },
    {
      id: 2,
      date: "2024-12-25",
      time: "10:00",
      doctor: "Dr. Michael Chen",
      type: "Initial Assessment",
      status: "pending",
      duration: "60 minutes",
      notes: "Complete ADHD assessment and treatment plan discussion",
    },
    {
      id: 3,
      date: "2024-12-15",
      time: "16:00",
      doctor: "Dr. Sarah Wilson",
      type: "Therapy Session",
      status: "completed",
      duration: "45 minutes",
      notes: "Cognitive behavioral therapy session",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredAppointments = appointments.filter((appointment) => {
    if (selectedTab === "upcoming") {
      return (
        appointment.status === "confirmed" || appointment.status === "pending"
      );
    } else if (selectedTab === "past") {
      return appointment.status === "completed";
    }
    return true;
  });

  return (
    <Layout>
      {/* Page Title */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Appointments
        </h1>
        <p className="text-gray-600 mt-2">
          Manage your upcoming and past appointments.
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          Book New Appointment
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setSelectedTab("upcoming")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === "upcoming"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Upcoming (
              {
                appointments.filter(
                  (a) => a.status === "confirmed" || a.status === "pending"
                ).length
              }
              )
            </button>
            <button
              onClick={() => setSelectedTab("past")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === "past"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Past (
              {appointments.filter((a) => a.status === "completed").length})
            </button>
          </nav>
        </div>
      </div>

      {/* Appointments List */}
      <div className="space-y-4">
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No appointments found
            </h3>
            <p className="text-gray-500">
              You don't have any {selectedTab} appointments.
            </p>
          </div>
        ) : (
          filteredAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {appointment.type}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        appointment.status
                      )}`}
                    >
                      {appointment.status.charAt(0).toUpperCase() +
                        appointment.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <p>
                        <strong>Date:</strong>{" "}
                        {new Date(appointment.date).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Time:</strong> {appointment.time}
                      </p>
                      <p>
                        <strong>Duration:</strong> {appointment.duration}
                      </p>
                    </div>
                    <div>
                      <p>
                        <strong>Doctor:</strong> {appointment.doctor}
                      </p>
                      <p>
                        <strong>Notes:</strong> {appointment.notes}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2 ml-4">
                  {appointment.status === "confirmed" && (
                    <>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                        Reschedule
                      </button>
                      <button className="px-3 py-1 text-sm border border-red-300 text-red-600 rounded-md hover:bg-red-50">
                        Cancel
                      </button>
                    </>
                  )}
                  {appointment.status === "pending" && (
                    <>
                      <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Confirm
                      </button>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                        Decline
                      </button>
                    </>
                  )}
                  {appointment.status === "completed" && (
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                      View Notes
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
};

export default Appointments;
