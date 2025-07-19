import React from "react";
import { useNavigate } from "react-router-dom";

const Header = () => {
  // CSS variable for primary color
  const primaryColor = "#2563eb"; // blue-600
  const hoverColor = "#1d4ed8"; // blue-700
  const navigate = useNavigate();

  return (
    <header className="bg-white py-2 border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <a href="/" className="flex items-center space-x-2 text-blue-600">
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
                className="h-8 w-8"
                aria-hidden="true"
              >
                <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
                <path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z" />
                <path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4" />
                <path d="M17.599 6.5a3 3 0 0 0 .399-1.375" />
                <path d="M6.003 5.125A3 3 0 0 0 6.401 6.5" />
                <path d="M3.477 10.896a4 4 0 0 1 .585-.396" />
                <path d="M19.938 10.5a4 4 0 0 1 .585.396" />
                <path d="M6 18a4 4 0 0 1-1.967-.516" />
                <path d="M19.967 17.484A4 4 0 0 1 18 18" />
              </svg>
              <span className="text-2xl font-bold">ADHDRapidCare</span>
            </a>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 absolute left-1/2 transform -translate-x-1/2">
            <a
              href="#services"
              className="text-gray-800 hover:text-blue-600 text-lg font-medium transition-colors duration-200"
            >
              Services
            </a>
            <a
              href="#about"
              className="text-gray-800 hover:text-blue-600 text-lg font-medium transition-colors duration-200"
            >
              About
            </a>
            {/* <a
              href="#pricing"
              className="text-gray-800 hover:text-blue-600 text-lg font-medium transition-colors duration-200"
            >
              Pricing
            </a> */}
            <a
              href="#contact"
              className="text-gray-800 hover:text-blue-600 text-lg font-medium transition-colors duration-200"
            >
              Contact
            </a>
          </div>

          {/* Login Button */}
          <div>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-lg shadow-md transition-all duration-300"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
