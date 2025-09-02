import React from 'react';

const ComingSoonCard = ({ 
  title = "Coming Soon",
  subtitle = "This feature is under development",
  description = "We're working hard to bring you this feature.",
  className = ""
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center ${className}`}>
      {/* Icon */}
      <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-6">
        <svg
          className="w-8 h-8 text-white"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 7.172V5L8 4z"
          />
        </svg>
      </div>

      {/* Content */}
      <div className="space-y-3">
        <h3 className="text-2xl font-bold text-gray-800 font-poppins">
          {title}
        </h3>
        
        <p className="text-gray-600 font-medium font-poppins">
          {subtitle}
        </p>
        
        <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto font-poppins">
          {description}
        </p>
      </div>

      {/* Progress indicator */}
      <div className="mt-6 space-y-3">
        <div className="flex justify-center space-x-1">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
        </div>
        
        <div className="w-24 bg-gray-200 rounded-full h-1 mx-auto">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 h-1 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonCard; 