import React from "react";
import { useNavigate } from "react-router-dom";
import Header from "./landing/Header";

const doctors = [
  {
    id: 1,
    name: "Dr. Ankur Krishna",
    specialization: "General Practitioner, MBBS, FRACGP",
    languages: "English, Hindi",
    gender: "Male",
    experience: "10+ years",
    availability: "Tomorrow, 8:40 AM",
    description:
      "Experienced GP with a focus on preventive care and chronic disease management. Specialized in family medicine and more.",
    image: "https://randomuser.me/api/portraits/men/31.jpg",
  },
  {
    id: 2,
    name: "Dr. Sarah Mitchell",
    specialization: "Psychiatrist, MD, PhD",
    languages: "English, Spanish",
    gender: "Female",
    experience: "15+ years",
    availability: "Today, 2:30 PM",
    description:
      "Board-certified psychiatrist with expertise in anxiety, depression, and stress management. Specialized in cognitive therapy.",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    id: 3,
    name: "Dr. Rajesh Kumar",
    specialization: "General Practitioner, MBBS",
    languages: "English, Hindi, Tamil",
    gender: "Male",
    experience: "8+ years",
    availability: "Tomorrow, 10:00 AM",
    description:
      "Dedicated family physician with a focus on preventive healthcare and chronic disease management.",
    image: "https://randomuser.me/api/portraits/men/54.jpg",
  },
  {
    id: 4,
    name: "Dr. Emily Chen",
    specialization: "Psychiatrist, MD",
    languages: "English, Mandarin",
    gender: "Female",
    experience: "12+ years",
    availability: "Today, 4:15 PM",
    description:
      "Specialized in mood disorders and anxiety management. Expert in both pharmacological and psychotherapy.",
    image: "https://randomuser.me/api/portraits/women/65.jpg",
  },
];

const DoctorList = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <div className="sticky top-0 z-50 bg-white shadow">
        <Header />
      </div>

      <main className="flex-grow py-12 container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-left mb-8">
          <h1 className="text-xl md:text-2xl font-semibold text-gray-800 mb-1">
            Find a Doctor
          </h1>
          <p className="text-gray-600 mt-2">
            Connect with qualified healthcare professionals
          </p>
        </div>

        {/* Filters */}
        {/* <div className="flex flex-wrap gap-10 mb-12">
  <select className="border border-gray-300  bg-white rounded-lg px-6 py-3 text-base text-gray-700 shadow-md focus:border-blue-500 focus:ring-blue-500 hover:border-blue-400 transition w-80">
    <option>Specialty</option>
    <option>General Practitioner</option>
    <option>Psychiatrist</option>
  </select>

  <select className="border border-gray-300 rounded-lg  bg-white px-6 py-3 text-base text-gray-700 shadow-md focus:border-blue-500 focus:ring-blue-500 hover:border-blue-400 transition w-80">
    <option>Language</option>
    <option>English</option>
    <option>Hindi</option>
    <option>Spanish</option>
    <option>Tamil</option>
    <option>Mandarin</option>
  </select>

  <select className="border border-gray-300 bg-white rounded-lg px-6 py-3 text-base text-gray-700 shadow-md focus:border-blue-500 focus:ring-blue-500 hover:border-blue-400 transition w-80">
    <option>Gender</option>
    <option>Male</option>
    <option>Female</option>
  </select>

  <select className="border border-gray-300 bg-white rounded-lg px-6 py-3 text-base text-gray-700 shadow-md focus:border-blue-500 focus:ring-blue-500 hover:border-blue-400 transition w-96">
    <option>Availability</option>
    <option>Today</option>
    <option>Tomorrow</option>
  </select>
</div> */}

        {/* Doctor Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {doctors.map((doc, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md border border-gray-200 p-6"
            >
              <div className="flex items-start gap-6">
                <img
                  src={doc.image}
                  alt={doc.name}
                  className="w-24 h-24 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">
                    {doc.name}
                  </h3>
                  <p className="text-sm font-medium text-blue-600 mb-3">
                    {doc.specialization}
                  </p>

                  <div className="text-sm text-gray-600 mb-4">
                    {/* Languages - Full Width */}
                    <div className="flex items-center gap-2 mb-2">
                      <img
                        src="/images/SVG (17).svg" // replace with your actual path
                        alt="Language Icon"
                        className="w-4 h-4 opacity-60"
                      />

                      <span>Speaks: {doc.languages}</span>
                    </div>

                    {/* Gender & Experience Side-by-Side */}
                    <div className="flex gap-2 ">
                      <div className="flex items-center gap-2">
                        <svg
                          className="w-4 h-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                        <span>{doc.gender}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <img
                          src="/images/SVG (18).svg" // replace with your actual path
                          alt="Language Icon"
                          className="w-4 h-4 opacity-60"
                        />

                        <span>{doc.experience}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-blue-600 mb-3">
                    Available: {doc.availability}
                  </p>

                  <p className="text-sm text-gray-500 mb-6 leading-relaxed line-clamp-2">
                    {doc.description}
                  </p>

                  <div className="flex items-center gap-4">
                    <button
                      className="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
                      onClick={() => navigate(`/doctor/${doc.id}`)}
                    >
                      View Profile
                    </button>
                    {/* <button className="bg-green-500 hover:bg-green-600 text-white text-sm px-5 py-2.5 rounded-lg font-medium transition">
              Book Appointment
            </button> */}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-2">
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-600 transition-colors">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 19l-7-7 7-7"
              ></path>
            </svg>
          </button>
          <button className="w-8 h-8 rounded-full bg-blue-500 text-white text-sm font-medium">
            1
          </button>
          <button className="w-8 h-8 rounded-full bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-sm font-medium transition-colors">
            2
          </button>
          <button className="w-8 h-8 rounded-full bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 text-sm font-medium transition-colors">
            3
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 text-gray-600 transition-colors">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </button>
        </div>
      </main>
    </div>
  );
};

export default DoctorList;
