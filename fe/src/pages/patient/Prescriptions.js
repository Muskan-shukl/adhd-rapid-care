import React, { useState } from "react";
import Layout from "./Layout";

const Prescriptions = () => {
  const [selectedFilter, setSelectedFilter] = useState("all");

  const prescriptions = [
    {
      id: 1,
      medication: "Adderall XR",
      dosage: "20mg",
      frequency: "Once daily",
      prescribedBy: "Dr. Sarah Wilson",
      prescribedDate: "2024-11-15",
      refills: 3,
      status: "active",
      instructions: "Take in the morning with food. Do not take after 2 PM.",
      sideEffects:
        "May cause decreased appetite, trouble sleeping, or increased heart rate.",
      nextRefill: "2024-12-15",
    },
    {
      id: 2,
      medication: "Ritalin LA",
      dosage: "30mg",
      frequency: "Once daily",
      prescribedBy: "Dr. Michael Chen",
      prescribedDate: "2024-10-20",
      refills: 1,
      status: "active",
      instructions: "Take in the morning. Avoid taking with acidic foods.",
      sideEffects: "May cause nervousness, dizziness, or stomach upset.",
      nextRefill: "2024-12-20",
    },
    {
      id: 3,
      medication: "Strattera",
      dosage: "40mg",
      frequency: "Twice daily",
      prescribedBy: "Dr. Sarah Wilson",
      prescribedDate: "2024-09-10",
      refills: 0,
      status: "discontinued",
      instructions: "Take with food. May take 2-4 weeks to see full effect.",
      sideEffects: "May cause nausea, fatigue, or decreased appetite.",
      nextRefill: null,
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "discontinued":
        return "bg-red-100 text-red-800";
      case "expired":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredPrescriptions = prescriptions.filter((prescription) => {
    if (selectedFilter === "all") return true;
    return prescription.status === selectedFilter;
  });

  return (
    <Layout>
      {/* Page Title */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Prescriptions
        </h1>
        <p className="text-gray-600 mt-2">
          View and manage your medication prescriptions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-2xl font-bold text-gray-900">
                {prescriptions.filter((p) => p.status === "active").length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <svg
                className="w-6 h-6 text-yellow-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Refills Needed
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {
                  prescriptions.filter(
                    (p) => p.status === "active" && p.refills <= 1
                  ).length
                }
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {prescriptions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setSelectedFilter("all")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "all"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              All ({prescriptions.length})
            </button>
            <button
              onClick={() => setSelectedFilter("active")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "active"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Active (
              {prescriptions.filter((p) => p.status === "active").length})
            </button>
            <button
              onClick={() => setSelectedFilter("discontinued")}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedFilter === "discontinued"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              Discontinued (
              {prescriptions.filter((p) => p.status === "discontinued").length})
            </button>
          </nav>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="space-y-4">
        {filteredPrescriptions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-400"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No prescriptions found
            </h3>
            <p className="text-gray-500">
              You don't have any {selectedFilter} prescriptions.
            </p>
          </div>
        ) : (
          filteredPrescriptions.map((prescription) => (
            <div
              key={prescription.id}
              className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {prescription.medication}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        prescription.status
                      )}`}
                    >
                      {prescription.status.charAt(0).toUpperCase() +
                        prescription.status.slice(1)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <p>
                        <strong>Dosage:</strong> {prescription.dosage}
                      </p>
                      <p>
                        <strong>Frequency:</strong> {prescription.frequency}
                      </p>
                      <p>
                        <strong>Prescribed by:</strong>{" "}
                        {prescription.prescribedBy}
                      </p>
                      <p>
                        <strong>Prescribed date:</strong>{" "}
                        {new Date(
                          prescription.prescribedDate
                        ).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p>
                        <strong>Refills remaining:</strong>{" "}
                        {prescription.refills}
                      </p>
                      {prescription.nextRefill && (
                        <p>
                          <strong>Next refill:</strong>{" "}
                          {new Date(
                            prescription.nextRefill
                          ).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex space-x-2 ml-4">
                  {prescription.status === "active" && (
                    <>
                      <button className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Request Refill
                      </button>
                      <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                        View Details
                      </button>
                    </>
                  )}
                  {prescription.status === "discontinued" && (
                    <button className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50">
                      View History
                    </button>
                  )}
                </div>
              </div>

              {/* Instructions and Side Effects */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Instructions
                  </h4>
                  <p className="text-gray-600">{prescription.instructions}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">
                    Side Effects
                  </h4>
                  <p className="text-gray-600">{prescription.sideEffects}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Layout>
  );
};

export default Prescriptions;
