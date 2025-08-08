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
        <div className="absolute top-1/2 left-8 -translate-y-1/2 text-5xl text-white opacity-70 pointer-events-none z-0 leading-tight">
          <div>TRUSTED</div>
          <div>CLINIC</div>
        </div>
        
        {/* Brain drawing image - large and positioned on right half */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none z-5 text-white">          <img 
            src="/images/brain.png" 
            alt="Brain drawing" 
            className="w-full h-full object-cover object-center blur-md"
          />
        </div>

        {/* Centered container */}
        <div className="flex justify-center relative" style={{ zIndex: 1 }}>
          <div className="w-full max-w-6xl text-center px-4">
            

            {/* Main Heading - centered */}
            {/* <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Specialist <span style={{ color: marineBlue }}>ADHD</span> Care Clinic
            </h1> */}
             <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Already Diagnosed with <span style={{ color: marineBlue }}>ADHD</span> ? 
            </h1>

            {/* Updated Subtitle - matching reference "Fast private diagnosis + FREE ongoing care for life" styling exactly */}
            <p className="text-lg text-gray-500 mb-8 font-normal">
             Australia’s First Specialist ADHD Care Clinic Focused 
on Ongoing Support
            </p>
{/* Badge - centered */}
            <div className="flex justify-center mb-6">
              <span className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium border-gray-200" style={{ backgroundColor: `${marineBlue}20`, color: marineBlue }}>
                100% Telehealth with groundbreaking support
              </span>
            </div>
            {/* Select text - centered */}
            <p className="text-lg text-gray-700 mb-8">
              Select
            </p>

            {/* Two Square Cards - centered */}
            <div className="flex justify-center mb-8">
              <div className="grid md:grid-cols-2 gap-8 max-w-2xl w-full">
                {/* ADHD Assessment Card */}
                <div className="bg-gray-50 rounded-xl border border-gray-200 shadow-sm p-8 text-center aspect-square flex flex-col" style={{ aspectRatio: '1' }}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-4 mt-2">
                    Assessment & Diagnosis
                  </h3>
                  <p className="text-green-600 mb-4 font-medium">Coming Early 
2026</p>
<p className="text-gray-600 mb-4 ">Full diagnostic 
service + report</p>
                  <div className="flex-grow"></div>
                  {/* <div  className="text-white px-4 py-2 rounded-full text-sm font-semibold mb-2" style={{ backgroundColor: 'rgb(30, 95, 116)' }}>
                    Coming Soon
                  </div> */}
                </div>

                {/* Ongoing Monitoring Card */}
                <div className="bg-white rounded-xl border-2  shadow-sm p-8 text-center aspect-square flex flex-col cursor-pointer" style={{ aspectRatio: '1',borderColor: 'rgb(30, 95, 116)' }} onClick={() => navigate('/care-plan')}>
                  <h3 className="font-semibold text-lg text-gray-900 mb-4 mt-2">
                   Care Plan
                  </h3>
                  <p className="text-green-600 mb-4 font-medium">Available NOW</p>
                  <p className="text-gray-600 mb-4 ">Weekly monitoring + nurse support + reports</p>
                  <p className="text-gray-600 mb-4 ">$20/week (or $79/month)</p>
                  <div className="flex-grow"></div>
                  <button
                    className="text-white px-6 py-2 rounded-lg font-semibold mb-2" style={{ backgroundColor: 'rgb(30, 95, 116)' }}
                    // style={{ backgroundColor: marineBlue, '&:hover': { backgroundColor: marineBlueDark } }}
                    onClick={() => navigate('/care-plan')}
                  >
                    Explore the Care Plan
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
