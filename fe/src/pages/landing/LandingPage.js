import React from 'react';
import Header from "./Header";
import Footer from "./Footer"
import { useNavigate } from 'react-router-dom';
import { Brain } from 'lucide-react';

const LandingPage = () => {
  const marineBlue = '#1e5f74' // Dark marine blue color
  const marineBlueDark = '#164a5a' // Even darker for hover states
  const lightBlue = '#5fb3d4' // Lighter blue for logo to match reference

  const navigate = useNavigate();

  return (
    <>
      <Header />
      <section className="relative py-20 md:py-32" style={{ background: 'linear-gradient(135deg, #e0f2fe 0%, #b3e5fc 100%)' }}>
        {/* White transparent "Trusted Clinic" background text - keep left positioned */}
        <div className="absolute top-20 left-8 text-5xl font-bold text-white opacity-50 pointer-events-none z-0 leading-tight">
          <div>TRUSTED</div>
          <div>CLINIC</div>
        </div>
        

        {/* Centered container */}
        <div className="flex justify-center">
          <div className="w-full max-w-4xl text-center px-4">
            {/* Badge - centered */}
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium border-gray-200" style={{ backgroundColor: `${marineBlue}20`, color: marineBlue }}>
                Australia's first specialist telehealth ADHD care clinic.
              </span>
            </div>

            {/* Main Heading - centered */}
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Specialist <span style={{ color: marineBlue }}>ADHD</span> Care Clinic
            </h1>

            {/* Updated Subtitle - matching reference "Fast private diagnosis + FREE ongoing care for life" styling exactly */}
            <p className="text-lg text-gray-500 mb-8 font-normal">
              Personal ongoing care – AI enhanced
            </p>
            <div className="absolute top-64 left-40 opacity-50 pointer-events-none z-0 text-white text-5xl font-bold ">
          <Brain className="h-40 w-40"  />
        </div>
<div className="absolute top-64 right-40 opacity-50 pointer-events-none z-0 text-white text-5xl font-bold ">
          <Brain className="h-40 w-40"  />
        </div>
        <div className="absolute bottom-20 right-20 opacity-50 pointer-events-none z-0 text-white text-5xl font-bold ">
          <Brain className="h-40 w-40"  />
        </div>
            {/* Select text - centered */}
            <p className="text-lg text-gray-700 mb-8">
              Select
            </p>

            {/* Two Square Cards - centered */}
            <div className="flex justify-center mb-8">
              <div className="grid md:grid-cols-2 gap-8 max-w-2xl w-full">
                {/* ADHD Assessment Card */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center aspect-square flex flex-col" style={{ aspectRatio: '1' }}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-4 mt-2">
                    ADHD Assessment<br />& Diagnosis
                  </h3>
                  <p className="text-green-600 mb-6 font-medium">14 Day Guarantee</p>
                  <div className="flex-grow"></div>
                  <div  className="text-white px-4 py-2 rounded-full text-sm font-semibold mb-2" style={{ backgroundColor: 'rgb(30, 95, 116)' }}>
                    Coming Soon
                  </div>
                </div>

                {/* Ongoing Monitoring Card */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center aspect-square flex flex-col cursor-pointer" style={{ aspectRatio: '1' }} onClick={() => navigate('/care-plan')}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-4 mt-2">
                    Ongoing Monitoring<br />& Care
                  </h3>
                  <p className="text-green-600 mb-6 font-medium">With live SMS monitoring</p>
                  <div className="flex-grow"></div>
                  <button
                    className="text-white px-6 py-2 rounded-lg font-semibold mb-2" style={{ backgroundColor: 'rgb(30, 95, 116)' }}
                    // style={{ backgroundColor: marineBlue, '&:hover': { backgroundColor: marineBlueDark } }}
                    onClick={() => navigate('/care-plan')}
                  >
                    See Care Plan
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer/>
    </>
  );
};

export default LandingPage;
