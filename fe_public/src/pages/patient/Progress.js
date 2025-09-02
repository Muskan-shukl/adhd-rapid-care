import React, { useState } from "react";
import Layout from "./Layout";

const Progress = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState("3months");

  const progressData = {
    assessmentScores: [
      { date: "2024-09-01", score: 75, type: "ADHD Assessment" },
      { date: "2024-10-01", score: 82, type: "ADHD Assessment" },
      { date: "2024-11-01", score: 78, type: "ADHD Assessment" },
      { date: "2024-12-01", score: 85, type: "ADHD Assessment" },
    ],
    symptoms: [
      { symptom: "Inattention", baseline: 8, current: 5, improvement: 37.5 },
      { symptom: "Hyperactivity", baseline: 7, current: 4, improvement: 42.9 },
      { symptom: "Impulsivity", baseline: 6, current: 3, improvement: 50.0 },
      { symptom: "Organization", baseline: 9, current: 6, improvement: 33.3 },
    ],
    goals: [
      {
        id: 1,
        goal: "Improve focus during work hours",
        status: "achieved",
        progress: 100,
      },
      {
        id: 2,
        goal: "Complete tasks on time",
        status: "in-progress",
        progress: 75,
      },
      {
        id: 3,
        goal: "Reduce procrastination",
        status: "in-progress",
        progress: 60,
      },
      {
        id: 4,
        goal: "Better time management",
        status: "not-started",
        progress: 0,
      },
    ],
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "achieved":
        return "bg-green-100 text-green-800";
      case "in-progress":
        return "bg-blue-100 text-blue-800";
      case "not-started":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 60) return "bg-blue-500";
    if (progress >= 40) return "bg-yellow-500";
    return "bg-gray-300";
  };

  return (
    <Layout>
      {/* Page Title */}
      <div className="mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          Progress Tracking
        </h1>
        <p className="text-gray-600 mt-2">
          Monitor your ADHD treatment progress and improvements.
        </p>
      </div>

      {/* Timeframe Selector */}
      <div className="mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setSelectedTimeframe("1month")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              selectedTimeframe === "1month"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            1 Month
          </button>
          <button
            onClick={() => setSelectedTimeframe("3months")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              selectedTimeframe === "3months"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            3 Months
          </button>
          <button
            onClick={() => setSelectedTimeframe("6months")}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              selectedTimeframe === "6months"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            6 Months
          </button>
        </div>
      </div>

      {/* Progress Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Overall Score
            </h3>
            <div className="p-2 bg-green-100 rounded-lg">
              <svg
                className="w-6 h-6 text-green-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M3.5 18.49l6-6.01 4 4L22 6.92l-1.41-1.41-7.09 7.97-4-4L2 16.99z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">85%</p>
          <p className="text-sm text-green-600">+10% from last month</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Symptom Improvement
            </h3>
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">41%</p>
          <p className="text-sm text-blue-600">Average improvement</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Goals Achieved
            </h3>
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-2">1/4</p>
          <p className="text-sm text-purple-600">25% completed</p>
        </div>
      </div>

      {/* Assessment History */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Assessment History
        </h3>
        <div className="space-y-4">
          {progressData.assessmentScores.map((assessment, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div>
                <p className="font-medium text-gray-900">{assessment.type}</p>
                <p className="text-sm text-gray-600">
                  {new Date(assessment.date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-gray-900">
                  {assessment.score}%
                </p>
                {index > 0 && (
                  <p
                    className={`text-sm ${
                      assessment.score >
                      progressData.assessmentScores[index - 1].score
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {assessment.score >
                    progressData.assessmentScores[index - 1].score
                      ? "+"
                      : ""}
                    {assessment.score -
                      progressData.assessmentScores[index - 1].score}
                    %
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Symptom Improvement */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Symptom Improvement
        </h3>
        <div className="space-y-4">
          {progressData.symptoms.map((symptom, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">
                    {symptom.symptom}
                  </span>
                  <span className="text-sm text-green-600">
                    +{symptom.improvement}%
                  </span>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${(symptom.current / symptom.baseline) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-600">
                    {symptom.current}/{symptom.baseline}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Goals Progress */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Treatment Goals
        </h3>
        <div className="space-y-4">
          {progressData.goals.map((goal) => (
            <div
              key={goal.id}
              className="border border-gray-200 rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{goal.goal}</h4>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    goal.status
                  )}`}
                >
                  {goal.status.replace("-", " ").charAt(0).toUpperCase() +
                    goal.status.slice(1).replace("-", " ")}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(
                      goal.progress
                    )}`}
                    style={{ width: `${goal.progress}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {goal.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Progress;
