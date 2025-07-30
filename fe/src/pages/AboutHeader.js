import React from "react";
import { useNavigate } from "react-router-dom";
import { Brain } from 'lucide-react';

const AboutHeader = () => {
  const marineBlue = '#1e5f74'; // Dark marine blue color
  const lightBlue = '#5fb3d4'; // Lighter blue for logo
  const mediumBlue = '#3b82f6'; // Medium blue for navigation
  const orangeAccent = '#f97316'; // Orange accent color
  const navigate = useNavigate();

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-white">
        {/* Orange top border */}
        
        <div className="max-w-6xl mx-auto flex h-16 items-center justify-between">
          {/* Back to Home Button - Left aligned */}
          <button
            className="flex items-center space-x-2 text-sm font-medium text-blue-600  transition-colors hover:text-blue-800"
            
            onClick={() => navigate('/')}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="24" 
              height="24" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
              
            >
              <path d="m12 19-7-7 7-7"></path>
              <path d="M19 12H5"></path>
            </svg>
            <span>Back to Home</span>
          </button>

          {/* Logo - Right aligned */}
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8 text-blue-600"  />
            <span className="text-2xl font-bold">
              <span className="text-blue-600 opacity-60" >ADHD</span>
              <span className="text-blue-600">RapidCare</span>
            </span>
          </div>
        </div>
      </header>
    </>
  );
};

export default AboutHeader;