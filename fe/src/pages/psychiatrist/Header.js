import React, { useEffect, useState } from 'react';
import { BellIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const Header = ({ toggleSidebar }) => {
  const [user, setUser] = useState({ name: '', profileImage: '' });

  // Helper function to get correct image URL (same as in Settings)
  const getProfileImageUrl = (imagePath) => {
    if (!imagePath) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    
    // If it's already a full URL, return as is
    if (imagePath.startsWith('https')) {
      return imagePath;
    }
    
    // Use the same domain as the API but without /api
    const baseUrl = 'https://adhdrapidcare-be.algofolks.com';
    
    // If it's a relative path, add the base URL
    if (imagePath.startsWith('/')) {
      return `${baseUrl}${imagePath}`;
    }
    
    // If it doesn't start with /, add it
    return `${baseUrl}/${imagePath}`;
  };

  const loadUserFromStorage = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser({
        name: parsed.name || 'User',
        profileImage: parsed.profileImage ? getProfileImageUrl(parsed.profileImage) : 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
      });
    }
  };

  useEffect(() => {
    // Load user data initially
    loadUserFromStorage();

    // Listen for storage changes (when localStorage is updated from other components)
    const handleStorageChange = (e) => {
      if (e.key === 'user') {
        loadUserFromStorage();
      }
    };

    // Listen for custom events (when Settings component updates user data)
    const handleUserUpdate = () => {
      loadUserFromStorage();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userUpdated', handleUserUpdate);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdated', handleUserUpdate);
    };
  }, []);

  return (
    <header className="bg-gray-200 py-3 flex items-center justify-between border-b border-teal-200 sticky top-0 z-30">
      {/* Left: Hamburger on small screens */}
      <div className="md:hidden">
        <button onClick={toggleSidebar} className="text-gray-700 focus:outline-none px-4">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Search (hidden on small screens) */}
      <div className="hidden md:flex items-center">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search patients, appointments..."
            className="pl-10 pr-4 py-2.5 w-80 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Profile (hidden on small screens) */}
      <div className="hidden md:flex items-center space-x-4">
        <div className="p-2 bg-white rounded-full shadow hover:shadow-md cursor-pointer">
          <BellIcon className="h-5 w-5 text-gray-600" />
        </div>
        <div className="flex items-center space-x-3 pl-4 pr-6">
          <img
            src={user.profileImage}
            alt={user.name}
            className="h-9 w-9 rounded-full object-cover border-2 border-white shadow-sm"
            onError={(e) => {
              e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
            }}
          />
          <span className="text-sm text-gray-800 font-medium">{user.name}</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
