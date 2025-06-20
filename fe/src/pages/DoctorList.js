import React from 'react';
import Header from './landing/Header';

const doctors = [
  {
    name: "Dr. Ankur Krishna",
    specialization: "General Practitioner, MBBS, FRACGP",
    languages: "Speaks: English, Hindi",
    gender: "Male",
    experience: "10+ years",
    availability: "Tomorrow, 8:00 AM",
    description: "Experienced GP with a focus on preventive care and chronic disease management. Specialized in family medicine and more.",
    image: "https://randomuser.me/api/portraits/men/31.jpg"
  },
  {
    name: "Dr. Sarah Mitchell",
    specialization: "Psychiatrist, MD, PhD",
    languages: "Speaks: English, Spanish",
    gender: "Female",
    experience: "5+ years",
    availability: "Today, 2:30 PM",
    description: "Board-certified psychiatrist with expertise in anxiety, depression, and stress management. Specialized in cognitive therapy.",
    image: "https://randomuser.me/api/portraits/women/44.jpg"
  },
  {
    name: "Dr. Rajesh Kumar",
    specialization: "General Practitioner, MBBS",
    languages: "Speaks: English, Hindi, Tamil",
    gender: "Male",
    experience: "6+ years",
    availability: "Tomorrow, 10:00 AM",
    description: "Dedicated family physician with a focus on preventive healthcare and chronic disease management.",
    image: "https://randomuser.me/api/portraits/men/54.jpg"
  },
  {
    name: "Dr. Emily Chen",
    specialization: "Psychiatrist, MD",
    languages: "Speaks: English, Mandarin",
    gender: "Female",
    experience: "12+ years",
    availability: "Today, 4:15 PM",
    description: "Specialized in mood disorders and anxiety management. Expert in both pharmacological and psychotherapy.",
    image: "https://randomuser.me/api/portraits/women/65.jpg"
  }
];

const DoctorList = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Find a Doctor</h1>
            <p className="text-sm text-gray-500">Connect with qualified healthcare professionals</p>
          </div>

          
      

          {/* Doctor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {doctors.map((doc, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-start gap-4">
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="w-14 h-14 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{doc.name}</h3>
                    <p className="text-sm text-green-600 font-medium mb-2">{doc.specialization}</p>
                    
                    <div className="space-y-1 mb-3">
                      <p className="text-xs text-gray-600">🗣️ {doc.languages}</p>
                      <p className="text-xs text-gray-600">👤 {doc.gender} · 📅 {doc.experience}</p>
                      <p className="text-xs text-green-600 font-medium">Available: {doc.availability}</p>
                    </div>
                    
                    <p className="text-xs text-gray-600 mb-4 leading-relaxed line-clamp-2">
                      {doc.description}
                    </p>
                    
                    <div className="flex items-center gap-3">
                      <button className="text-sm text-green-600 font-medium hover:text-green-700 transition-colors">
                        View Profile
                      </button>
                      <button className="bg-green-500 hover:bg-green-600 text-white text-sm px-4 py-2 rounded-lg font-medium transition-colors">
                        Book Appointment
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center items-center gap-2">
            <button className="w-8 h-8 rounded-full bg-green-500 text-white text-sm font-medium">
              1
            </button>
            <button className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium transition-colors">
              2
            </button>
            <button className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium transition-colors">
              3
            </button>
            <span className="text-gray-400 mx-1">...</span>
            <button className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium transition-colors">
              →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorList;