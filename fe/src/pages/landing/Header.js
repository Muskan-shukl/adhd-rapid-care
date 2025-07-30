import React from "react";
import { useNavigate } from "react-router-dom";
import { Brain } from 'lucide-react';

const Header = () => {
  const marineBlue = '#1e5f74'; // Dark marine blue color
  const marineBlueDark = '#164a5a'; // Even darker for hover states
  const lightBlue = '#5fb3d4'; // Lighter blue for logo
  const navigate = useNavigate();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-none bg-white backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
            <Brain className="h-8 w-8" style={{color: lightBlue}} />
            <span className="text-2xl font-bold">
              <span style={{color: lightBlue}}>ADHD</span>
              <span style={{color: marineBlue}}>RapidCare</span>
            </span>
          </div>

          {/* Navigation Links - Centered */}
          <nav className="hidden md:flex space-x-8">
            <button 
              className="text-[#1e5f74] transition-colors hover:text-blue-600" 
              onClick={() => navigate('/about-adhd')}
            >
              About ADHD
            </button>
            <button 
              className="text-[#1e5f74] transition-colors hover:text-blue-600" 
              onClick={() => navigate('/care-plan')}
            >
              Care Plan
            </button>
            <button 
              className="text-[#1e5f74] transition-colors hover:text-blue-600" 
              onClick={() => navigate('/medications')}
            >
              Medications
            </button>
          </nav>

          {/* See Care Plan Button - Right aligned */}
          <button
            style={{ background: marineBlue }}
            className="text-white px-4 py-1.5 rounded text-sm font-medium transition-opacity"
            onClick={() => navigate('/care-plan')}
          >
            See Care Plan
          </button>
        </div>
      </header>
    </>
  );
};

export default Header;
