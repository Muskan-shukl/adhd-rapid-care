import React from 'react';
import { Download, Clock, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function ADHACourse() {
  const navigate = useNavigate();

  const modules = [
    {
      id: 1,
      title: "Understanding ADHD Fundamentals",
      duration: "15 mins",
      description: "Learn the basic concepts, symptoms, and diagnostic criteria for ADHD in clinical settings.",
      status: "completed",
      statusText: "completed",
      actionText: "Review",
      actionColor: "bg-green-500 hover:bg-green-600"
    },
    {
      id: 2,
      title: "Assessment & Diagnosis",
      duration: "20 mins",
      description: "Master the assessment tools and diagnostic procedures for ADHD patients.",
      status: "completed",
      statusText: "completed",
      actionText: "Review",
      actionColor: "bg-green-500 hover:bg-green-600"
    },
    {
      id: 3,
      title: "Treatment Strategies",
      duration: "25 mins",
      description: "Explore evidence-based treatment approaches and medication management.",
      status: "in-progress",
      statusText: "in progress",
      actionText: "Continue",
      actionColor: "bg-blue-500 hover:bg-blue-600"
    },
    {
      id: 4,
      title: "Patient Communication",
      duration: "15 mins",
      description: "Develop effective communication skills for working with ADHD patients.",
      status: "not-started",
      statusText: "not started",
      actionText: "Start",
      actionColor: "bg-gray-400 hover:bg-gray-500"
    },
    {
      id: 5,
      title: "Ongoing Care Management",
      duration: "20 mins",
      description: "Learn about long-term care planning and patient follow-up strategies.",
      status: "not-started",
      statusText: "not started",
      actionText: "Start",
      actionColor: "bg-gray-400 hover:bg-gray-500"
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'not-started':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    return null;
  };

  const handleModuleClick = (moduleId) => {
    navigate(`/module/${moduleId}`);
  };

  const completedModules = modules.filter(module => module.status === 'completed').length;
  const totalModules = modules.length;
  const progressPercentage = Math.round((completedModules / totalModules) * 100);

  return (
    <div className="bg-white">

        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            ADHD Training Course for Nurses
          </h1>
          <p className="text-gray-600 mt-2">
            A guided learning program to support ADHD patient care with evidence-based nursing practices.
          </p>
          
          {/* Progress Section with Card and Circular Progress */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start justify-between mt-6">
            {/* Progress Chip Design */}
            <div className="bg-white rounded-lg shadow-md p-4 lg:p-6 border border-gray-100 flex-1 w-full">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 self-start">
                    In Progress
                  </span>
                  <span className="text-gray-700 font-medium text-sm sm:text-base">
                    {completedModules} of {totalModules} modules completed
                  </span>
                </div>
                <div className="w-full max-w-md">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                </div>
                {/* <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 lg:px-6 rounded-lg transition-colors duration-200 self-start text-sm lg:text-base">
                  Continue Course
                </button> */}
              </div>
            </div>
            
            {/* Circular Progress Indicator - Right End */}
            <div className="text-center lg:ml-auto w-full lg:w-auto">
              <div className="relative inline-block">
                <svg className="w-20 h-20 lg:w-24 lg:h-24 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-gray-200"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-blue-500"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - progressPercentage / 100)}`}
                    strokeLinecap="round"
                    style={{
                      transformOrigin: 'center',
                      transform: 'rotate(-90deg)'
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl lg:text-2xl font-bold text-blue-500">{progressPercentage}%</span>
                </div>
              </div>
              <p className="text-gray-700 text-base lg:text-lg font-medium">
                {completedModules} of {totalModules} modules completed
              </p>
            </div>
          </div>
        </div>

        {/* Course Modules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {modules.map((module) => (
            <div 
              key={module.id} 
              className="bg-white rounded-lg shadow-md p-6 border border-gray-100 cursor-pointer hover:shadow-lg transition-all duration-200"
              onClick={() => handleModuleClick(module.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 font-medium">
                    Module {module.id}
                  </span>
                  {getStatusIcon(module.status)}
                </div>
                <Download className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" />
              </div>
              
              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                {module.title}
              </h3>
              
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
                <Clock className="w-4 h-4" />
                <span>{module.duration}</span>
              </div>
              
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                {module.description}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(module.status)}`}></div>
                  <span className="text-sm text-gray-600 capitalize">
                    {module.statusText}
                  </span>
                </div>
                
                <button
                  className={`px-4 py-2 rounded-lg text-white font-medium transition-colors duration-200 ${module.actionColor}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleModuleClick(module.id);
                  }}
                >
                  {module.actionText}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Certificate Section */}
        <div className="text-center mt-12 py-8  bg-gray-50">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 rounded-full mb-6">
           <img src="/images/SVG (24).svg" alt="ADHA" className="w-8 h-8" />
          </div>
          
          <h1 className="text-2xl font-semibold text-gray-900">
            Complete All Modules to Earn Your Certificate
          </h1>
          
          <p className="text-gray-600 mt-2 max-w-md mx-auto text-sm">
            Finish the remaining {totalModules - completedModules} modules to receive your ADHD Care Certification
          </p>
          
          <button className="bg-gray-200 text-gray-500 px-6 py-3 mt-4 rounded-lg font-medium transition-colors duration-200">
            Download Certificate
          </button>
        </div>

    </div>
  );
}

export default ADHACourse;
