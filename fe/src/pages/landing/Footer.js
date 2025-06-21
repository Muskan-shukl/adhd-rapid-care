import React from "react";

const Footer = () => {
  // CSS variable for primary color
  const primaryColor = "#045484";

  return (
    <footer className="bg-gray-100 pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          {/* Column 1: Logo and description */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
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
                style={{ color: primaryColor }}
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
              <span className="text-2xl font-semibold text-gray-800">
                ADHDRapidCare
              </span>
            </div>
            <p className="text-gray-600">
              Fast, accurate ADHD diagnosis led by internationally recognized
              medical experts.
            </p>
          </div>

          {/* Column 2: Services */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Services</h3>
            <ul className="space-y-2 text-gray-600">
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  ADHD Assessment
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Psychiatric Consultation
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Treatment Planning
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Medication Guidance
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Company</h3>
            <ul className="space-y-2 text-gray-600">
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Our Team
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="#"
                  style={{ color: "#4b5563" }}
                  onMouseEnter={(e) => {
                    e.target.style.color = primaryColor;
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#4b5563";
                  }}
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Contact</h3>
            <ul className="space-y-2 text-gray-600">
              <li>1-800-ADHD-CARE</li>
              <li>info@adhdrapidcare.com</li>
              <li>Mon-Fri: 8AM-6PM</li>
              <li>Sat: 9AM-2PM</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-gray-500 text-sm">
          <p>
            © 2025 ADHDRapidCare. All rights reserved. All medical consultations
            are conducted by psychiatrists registered with AHPRA.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
