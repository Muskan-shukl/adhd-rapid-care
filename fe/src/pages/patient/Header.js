import React, { useEffect, useState } from "react";
import { BellIcon } from "@heroicons/react/24/outline";

const Header = ({ toggleSidebar, user = { name: '', profileImage: '' }, loadingUser = false }) => {
  const [loading, setLoading] = useState(true);
  const [localUser, setUser] = useState(user);

  // Helper function to get correct image URL
  const getProfileImageUrl = (imagePath) => {
    if (!imagePath) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    if (imagePath.startsWith('https')) {
      return imagePath;
    }
    const baseUrl = 'https://adhdrapidcare-be.algofolks.com';
    if (imagePath.startsWith('/')) {
      return `${baseUrl}${imagePath}`;
    }
    return `${baseUrl}/${imagePath}`;
  };

  useEffect(() => {
    setUser(user);
  }, [user]);

  useEffect(() => {
    setLoading(true);
    // Get user from localStorage only
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setUser({
        name: parsed.name || 'Patient',
        profileImage: parsed.profileImage ? getProfileImageUrl(parsed.profileImage) : 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
      });
    }
    setLoading(false);
  }, []);

  // Listen for custom events (when Settings component updates user data)
  useEffect(() => {
    const handleUserUpdate = () => {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        setUser({
          name: parsed.name || 'Patient',
          profileImage: parsed.profileImage ? getProfileImageUrl(parsed.profileImage) : 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
        });
      }
    };

    window.addEventListener('userUpdated', handleUserUpdate);

    return () => {
      window.removeEventListener('userUpdated', handleUserUpdate);
    };
  }, []);

  return (
    <header className="bg-gray-200 py-3 flex items-center justify-between border-b border-gray-300 sticky top-0 z-30">
      {/* Left: Hamburger on small screens */}
      <div className="lg:hidden">
        <button
          onClick={toggleSidebar}
          className="text-gray-700 focus:outline-none px-4"
        >
          <svg
            className="w-7 h-7"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>

      {/* Search (hidden on small screens) */}
      <div className="hidden lg:flex items-center">
        <div className="relative">
          {/* Search bar removed */}
        </div>
      </div>

      {/* Profile (hidden on small screens) */}
      <div className="hidden lg:flex items-center space-x-4">
        {/* <div className="p-2 bg-white rounded-full shadow hover:shadow-md cursor-pointer">
          <BellIcon className="h-5 w-5 text-gray-600" />
        </div> */}
        <div className="flex items-center space-x-3 pl-4 pr-6">
          {loading ? (
            <>
              <div className="h-9 w-9 rounded-full bg-gray-200 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
            </>
          ) : (
            <>
              <img
                src={getProfileImageUrl(localUser.profileImage)}
                alt={localUser.name}
                className="h-9 w-9 rounded-full object-cover border-2 border-white shadow-sm"
                onError={(e) => {
                  e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                }}
              />
              <span className="text-sm text-gray-800 font-medium">{localUser.name}</span>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
