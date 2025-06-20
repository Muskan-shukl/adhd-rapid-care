import React from "react";
import Header from "./Header";
import { BsClock, BsCurrencyDollar, BsAward } from "react-icons/bs";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <Header />
      <div className="max-w-4xl mx-auto flex flex-col items-center justify-center pt-16 pb-10 px-4 ">
        <div className="mb-2 mt-4">
          <span
            className="inline-block bg-primary/10 border border-[#045484] text-[#045484] text-sm font-medium px-4 py-1 rounded-full shadow-sm tracking-tight"
            style={{ letterSpacing: 0.1 }}
          >
            Led by Professor John Gall - Internationally Recognized Medical
            Expert
          </span>
        </div>
        <h1
          className="text-5xl sm:text-6xl font-extrabold text-center leading-tight mt-2"
          style={{ letterSpacing: "-0.02em" }}
        >
          ADHD Diagnosis in <span className="text-[#045484]">14 Days</span>{" "}
          <span className="text-black">-</span>
          <br />
          Guaranteed
        </h1>
        <p className="mt-6 text-lg text-gray-700 text-center max-w-3xl">
          Transform your life with a fast, accurate ADHD diagnosis. Our
          AI-supported clinical workflow delivers comprehensive assessment
          results in just 14 days.
        </p>
        <div className="flex flex-col sm:flex-row gap-8 mt-10 mb-8 w-full max-w-4xl justify-center">
          <div className="flex-1 bg-white rounded-2xl shadow-lg p-6 flex items-center gap-5">
            <BsClock className="text-4xl text-[#045484]" />
            <div>
              <span className="font-bold text-lg text-black">FAST</span>
              <p className="text-sm text-gray-600">14-day turnaround</p>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-2xl shadow-lg p-6 flex items-center gap-5">
            <BsCurrencyDollar className="text-4xl text-[#045484]" />
            <div>
              <span className="font-bold text-lg text-black">BEST VALUE</span>
              <p className="text-sm text-gray-600">$1,399 complete package</p>
            </div>
          </div>
          <div className="flex-1 bg-white rounded-2xl shadow-lg p-6 flex items-center gap-5">
            <BsAward className="text-4xl text-[#045484]" />
            <div>
              <span className="font-bold text-lg text-black">TRUSTED</span>
              <p className="text-sm text-gray-600">Expert-led care</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          <button
            className=" text-white font-semibold px-6 py-3 rounded-lg shadow transition duration-200"
            style={{
              background: "linear-gradient(135deg, #2e86ab, #48cae4)",
            }}
          >
            Book Your Assessment Today
          </button>
          <button className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 font-semibold px-6 py-3 rounded-lg shadow transition duration-200">
            Learn More
          </button>
        </div>
      </div>

      <section className="py-20">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-4xl font-semibold text-gray-900 sm:text-5xl">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">
              Our streamlined process is led by expert psychiatrists, supported
              by advanced AI tools that enhance assessment accuracy and
              efficiency.
            </p>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-8 text-left">
            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <div className="flex-shrink-0">
                <div
                  className="flex items-center justify-center h-14 w-14 rounded-xl text-[#045484] font-bold text-2xl"
                  style={{ backgroundColor: "#e0f2fe" }}
                >
                  1
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-base font-semibold text-gray-900">
                  Comprehensive Pre-Assessment
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Complete our validated assessment using smart diagnostic
                  technology that streamlines the evaluation process while
                  maintaining clinical accuracy.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <div className="flex-shrink-0">
                <div
                  className="flex items-center justify-center h-14 w-14 rounded-xl text-[#045484] font-bold text-2xl"
                  style={{ backgroundColor: "#e0f2fe" }}
                >
                  2
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-base font-semibold text-gray-900">
                  Expert Psychiatric Consultation
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Meet one-on-one with one of our qualified psychiatrists who
                  will review your assessment and conduct a thorough clinical
                  evaluation via secure video consultation.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-200">
              <div className="flex-shrink-0">
                <div
                  className="flex items-center justify-center h-14 w-14 rounded-xl text-[#045484] font-bold text-2xl"
                  style={{ backgroundColor: "#e0f2fe" }}
                >
                  3
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-base font-semibold text-gray-900">
                  Diagnosis & Treatment Plan
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Receive your confirmed diagnosis with detailed treatment
                  recommendations, including prescription guidance where
                  appropriate.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-semibold text-gray-900 sm:text-5xl">
            Complete Package - $1,399
          </h2>
          <p className="mt-4 text-lg text-gray-600">
            Everything you need for accurate ADHD diagnosis and treatment
            guidance
          </p>

          <div className="mt-16 max-w-2xl mx-auto bg-white border border-sky-200 rounded-2xl p-8 text-left ">
            <div className="text-center">
              <h3 className="text-2xl font-semibold text-gray-900">
                Comprehensive ADHD Assessment
              </h3>
              <p className="text-5xl font-semibold text-[#045484] mt-4">
                $1,399
              </p>
              <p className="mt-2 text-sm text-gray-500">
                Complete process from start to finish in 14 days
              </p>
              <p className="mt-4 text-sm text-gray-500">
                OR AfterPay 4 payments of{" "}
                <span className="text-[#045484] font-bold">$350</span>
              </p>
            </div>

            <ul className="mt-8 space-y-4 text-sm text-gray-900">
              <li className="flex items-start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-green-500 mr-3 flex-shrink-0"
                >
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
                <span>
                  <span className=" text-gray-900">
                    Comprehensive Assessment
                  </span>{" "}
                  - Validated diagnostic tools and questionnaires
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-green-500 mr-3 flex-shrink-0"
                >
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
                <span>
                  <span className=" text-gray-900">
                    Psychiatric Consultation
                  </span>{" "}
                  - One-on-one session with qualified psychiatrist
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-green-500 mr-3 flex-shrink-0"
                >
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
                <span>
                  <span className=" text-gray-900">Confirmed Diagnosis</span> -
                  Detailed diagnostic report
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-green-500 mr-3 flex-shrink-0"
                >
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
                <span>
                  <span className=" text-gray-900">
                    Medication Consultation
                  </span>{" "}
                  - Treatment recommendations if needed
                </span>
              </li>
              <li className="flex items-start">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5 text-green-500 mr-3 flex-shrink-0"
                >
                  <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                  <path d="m9 11 3 3L22 4"></path>
                </svg>
                <span>
                  <span className=" text-gray-900">14-Day Turnaround</span> -
                  Complete process from start to finish
                </span>
              </li>
            </ul>

            <div className="mt-8 flex items-start text-sm">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-red-500 mr-3 flex-shrink-0"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10"></circle>
                <path d="m15 9-6 6"></path>
                <path d="m9 9 6 6"></path>
              </svg>
              <p className="text-gray-500">
                Please note: Our services are privately billed and not eligible
                for Medicare rebates or private health insurance claims.
              </p>
            </div>

            <div className="mt-8">
              <button
                className="w-full text-white font-semibold px-6 py-4 rounded-lg shadow-md transition duration-200"
                style={{
                  background: "linear-gradient(135deg, #2e86ab, #48cae4)",
                }}
              >
                Book Assessment Now
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-8xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="text-left">
              <span
                className="inline-block bg-primary/10 border border-[#045484] text-[#045484] text-sm font-medium px-4 py-1 rounded-full shadow-sm tracking-tight"
                style={{ letterSpacing: 0.1 }}
              >
                Clinic Director and Chief Medical Officer
              </span>
              <h2 className="text-4xl font-bold text-gray-900 mt-4">
                Clinical Associate Professor John AM Gall
              </h2>
              <p className="mt-4 text-gray-600">
                Professor Gall brings unparalleled expertise to ADHDRapidCare
                with his extensive background in pediatric medicine, forensic
                pathology, and clinical leadership. His commitment to medical
                excellence and ethical practice ensures that every patient
                receives the highest standard of care.
              </p>

              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900">
                  Academic Qualifications
                </h3>
                <div className="grid grid-cols-2 gap-x-8 mt-4 text-gray-900">
                  <ul className="space-y-2 list-disc list-inside">
                    <li>BSc (Hons)</li>
                    <li>PhD</li>
                    <li>FFCFM (RCPA)</li>
                    <li>DMJ (Clin & Path)</li>
                  </ul>
                  <ul className="space-y-2 list-disc list-inside">
                    <li>MB, BS</li>
                    <li>FFFLM (RCP Lond)</li>
                    <li>RCPathME</li>
                  </ul>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-semibold text-gray-900">
                  Current Leadership Positions
                </h3>
                <ul className="mt-4 space-y-2 text-gray-600 list-disc list-inside">
                  <li>
                    Consultant Forensic Physician, Department of Paediatrics,
                    The University of Melbourne
                  </li>
                  <li>Victorian Forensic Paediatric Medical Service</li>
                  <li>Governor, Milton Keynes University Hospital NHS Trust</li>
                  <li>
                    Medical Examiner, London North West University Healthcare
                    NHS Trust
                  </li>
                  <li>
                    Expert Witness Lead, Faculty of Forensic and Legal Medicine
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <img
                src="https://wzlralxs.manus.space/assets/professor_gall_enhanced-xNSAAKeL.jpg"
                alt="Professor John AM Gall"
                className="rounded-2xl shadow-xl w-full"
              />
              <div className="flex justify-between items-center mt-4">
                <p className="text-gray-500">ADHDRapidCare Clinic Director</p>
                <div className="bg-[#045484] text-white text-center text-sm font-semibold px-4 py-2 rounded-lg shadow-md">
                  <p>International</p>
                  <p>Medical Expert</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Decorative background pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "url(/public/images/SVG%20(13).svg) no-repeat right top",
          opacity: 0.08,
          zIndex: 0,
        }}
      />
    </div>
  );
};

export default LandingPage;
