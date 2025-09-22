'use client'

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, Calendar, UserPlus } from 'lucide-react';

const Header = () => {
  const marineBlue = '#1e5f74'; // Dark marine blue color
  const marineBlueDark = '#164a5a'; // Even darker for hover states
  const lightBlue = '#5fb3d4'; // Lighter blue for logo
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState('');

  useEffect(() => {
    // Check if user is logged in and get role
    const checkLoginStatus = () => {
      const token = localStorage.getItem('access_token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        const user = JSON.parse(userStr);
        setIsLoggedIn(true);
        setUserRole(user.role);
      } else {
        setIsLoggedIn(false);
        setUserRole('');
      }
    };

    // Check initially
    checkLoginStatus();

    // Add event listener for storage changes
    window.addEventListener('storage', checkLoginStatus);

    return () => {
      window.removeEventListener('storage', checkLoginStatus);
    };
  }, []);

  const handleDashboardClick = () => {
    switch (userRole) {
      case 'patient':
        router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}/dashboard`);
        break;
      case 'nurse':
        router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}/nurse/dashboard`);
        break;
      case 'psychiatrist':
        router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}/psychiatrist/dashboard`);
        break;
      case 'admin':
        router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}/admin/dashboard`);
        break;
      default:
        router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-none bg-white ">
      <div className="container mx-auto flex h-16 items-center px-4">
        {/* Logo */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => router.push('/')}>
          <Brain className="h-8 w-8" style={{color: lightBlue}} />
          <span className="text-2xl font-bold">
            <span style={{color: lightBlue}}>ADHD</span>
            <span style={{color: marineBlue}}>RapidCare</span>
          </span>
        </div>

        {/* Navigation Links - Centered */}
        <div className="flex-1 flex justify-center">
          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            <button 
              className="text-black transition-colors hover:text-[#164a5a]" 
              onClick={() => router.push('/about-adhd')}
            >
              About ADHD
            </button>
            <button 
              className="text-black transition-colors hover:text-[#164a5a]" 
              onClick={() => router.push('/care-plan')}
            >
              Care Plan
            </button>
            <button 
              className="text-black transition-colors hover:text-[#164a5a]" 
              onClick={() => router.push('/medications')}
            >
              Medications
            </button>
          </nav>

          {/* Mobile Navigation */}
          <nav className="flex md:hidden space-x-3">
            <button
              style={{ background: 'linear-gradient(135deg, #2e86ab, #48cae4)' }}
              className="hover:opacity-90 text-white p-2 rounded text-sm font-medium transition-opacity flex items-center justify-center"
              onClick={() => router.push('/care-plan')}
            >
              <Calendar className="h-5 w-5" />
            </button>
            
            <button
              style={{ background: 'linear-gradient(135deg, #2e86ab, #48cae4)' }}
              className="hover:opacity-90 text-white p-2 rounded text-sm font-medium transition-opacity flex items-center justify-center"
              onClick={() => router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}`)}
            >
              <UserPlus className="h-5 w-5" />
            </button>
          </nav>
        </div>

        {/* Right-aligned buttons - Desktop only */}
        <div className="hidden md:flex items-center space-x-4 ml-auto">
          {isLoggedIn ? (
            <button
              style={{ background: 'linear-gradient(135deg, #2e86ab, #48cae4)' }}
              className="hover:opacity-90 text-white px-6 py-2 rounded text-sm font-medium transition-opacity"
              onClick={handleDashboardClick}
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                style={{ background: 'linear-gradient(135deg, #2e86ab, #48cae4)' }}
                className="hover:opacity-90 text-white px-4 py-1.5 rounded text-sm font-medium transition-opacity"
                onClick={() => router.push('/care-plan')}
              >
                Make a Booking
              </button>
              
              <button
                style={{ background: 'linear-gradient(135deg, #2e86ab, #48cae4)' }}
                className="hover:opacity-90 text-white px-4 py-1.5 rounded text-sm font-medium transition-opacity"
                onClick={() => router.push(`${process.env.NEXT_PUBLIC_BASE_URL1}`)}
              >
                Login/Join
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;

