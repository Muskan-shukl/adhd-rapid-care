import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import {
  BsClock,
  BsCurrencyDollar,
  BsAward,
  BsCalendarEvent,
  BsTelephone,
  BsEnvelope,
} from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  // CSS variable for primary color
  const primaryColor = "#045484";
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <Header />
      <main className="pt-20">
        {" "}
        {/* Added padding-top to account for fixed header */}
        <section className="relative">
          <div
            className="absolute inset-0 z-0"
            style={{
              background:
                "linear-gradient(to bottom, hsl(200, 100%, 97%), white)",
            }}
          ></div>
          <div
            className="absolute inset-0 pointer-events-none z-0"
            style={{
              backgroundImage: "url(/images/SVG%20(13).svg)",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right top",
              opacity: 0.08,
            }}
          />
          <div className="absolute inset-0 flex flex-col items-start justify-start pointer-events-none z-0 p-4 sm:p-10">
            <p
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-black opacity-5"
              style={{ letterSpacing: "0.1em", lineHeight: "1" }}
            >
              TRUSTED
            </p>
            <p
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-black opacity-5"
              style={{ letterSpacing: "0.1em", lineHeight: "1" }}
            >
              CLINIC
            </p>
          </div>
          <div className="max-w-4xl mx-auto flex flex-col items-center justify-center pt-8 sm:pt-16 pb-6 sm:pb-10 px-4 relative z-10">
            <div className="mb-2 mt-4">
              <span
                className="inline-block bg-primary/10 border text-xs sm:text-sm font-medium px-3 sm:px-4 py-1 rounded-full shadow-sm tracking-tight text-center"
                style={{
                  borderColor: primaryColor,
                  color: primaryColor,
                  letterSpacing: 0.1,
                }}
              >
                Led by Professor John Gall - Internationally Recognized Medical
                Expert
              </span>
            </div>
            <h1
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-center leading-tight mt-2 px-2"
              style={{ letterSpacing: "-0.02em" }}
            >
              ADHD Diagnosis in{" "}
              <span style={{ color: primaryColor }}>14 Days</span>{" "}
              <span className="text-black">-</span>
              <br />
              Guaranteed
            </h1>
            <p className="mt-4 sm:mt-6 text-base sm:text-lg text-gray-700 text-center max-w-3xl px-2">
              Transform your life with a fast, accurate ADHD diagnosis. Our
              AI-supported clinical workflow delivers comprehensive assessment
              results in just 14 days.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mt-6 sm:mt-10 mb-6 sm:mb-8 w-full max-w-4xl justify-center px-2">
              <div className="flex-1 bg-white rounded-2xl shadow-lg p-4 sm:p-6 flex items-center gap-3 sm:gap-5">
                <BsClock
                  className="text-3xl sm:text-4xl flex-shrink-0"
                  style={{ color: primaryColor }}
                />
                <div>
                  <span className="font-bold text-base sm:text-lg text-black">
                    FAST
                  </span>
                  <p className="text-xs sm:text-sm text-gray-600">
                    14-day turnaround
                  </p>
                </div>
              </div>
              <div className="flex-1 bg-white rounded-2xl shadow-lg p-4 sm:p-6 flex items-center gap-3 sm:gap-5">
                <BsCurrencyDollar
                  className="text-3xl sm:text-4xl flex-shrink-0"
                  style={{ color: primaryColor }}
                />
                <div>
                  <span className="font-bold text-base sm:text-lg text-black">
                    BEST VALUE
                  </span>
                  <p className="text-xs sm:text-sm text-gray-600">
                    $1,399 complete package
                  </p>
                </div>
              </div>
              <div className="flex-1 bg-white rounded-2xl shadow-lg p-4 sm:p-6 flex items-center gap-3 sm:gap-5">
                <BsAward
                  className="text-3xl sm:text-4xl flex-shrink-0"
                  style={{ color: primaryColor }}
                />
                <div>
                  <span className="font-bold text-base sm:text-lg text-black">
                    TRUSTED
                  </span>
                  <p className="text-xs sm:text-sm text-gray-600">
                    Expert-led care
                  </p>
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-center gap-3 sm:gap-4 mt-2 w-full max-w-md sm:max-w-none px-2">
              <button
                className="text-white font-semibold px-4 sm:px-6 py-3 rounded-lg shadow transition duration-200 text-sm sm:text-base"
                style={{
                  background: "linear-gradient(135deg, #2e86ab, #48cae4)",
                }}
                onClick={() => navigate("/doctor_list")}
              >
                Book Your Assessment Today
              </button>
              <button
                className="bg-white border border-gray-300 text-gray-700 font-semibold px-4 sm:px-6 py-3 rounded-lg shadow transition duration-200 text-sm sm:text-base"
                style={{
                  backgroundColor: "white",
                  color: "#374151",
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = primaryColor;
                  e.target.style.color = "white";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "white";
                  e.target.style.color = "#374151";
                }}
              >
                Learn More
              </button>
            </div>
          </div>
        </section>
        <section id="services" className="py-12 sm:py-16 md:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900">
                How It Works
              </h2>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 max-w-3xl mx-auto px-2">
                Our streamlined process is led by expert psychiatrists,
                supported by advanced AI tools that enhance assessment accuracy
                and efficiency.
              </p>
            </div>

            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
                  <div
                    className="flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-xl font-bold text-xl sm:text-2xl"
                    style={{
                      backgroundColor: "#e0f2fe",
                      color: primaryColor,
                    }}
                  >
                    1
                  </div>
                </div>
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                    Comprehensive Pre-Assessment
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-500">
                    Complete our validated assessment using smart diagnostic
                    technology that streamlines the evaluation process while
                    maintaining clinical accuracy.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
                  <div
                    className="flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-xl font-bold text-xl sm:text-2xl"
                    style={{
                      backgroundColor: "#e0f2fe",
                      color: primaryColor,
                    }}
                  >
                    2
                  </div>
                </div>
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                    Expert Psychiatric Consultation
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-500">
                    Meet one-on-one with one of our qualified psychiatrists who
                    will review your assessment and conduct a thorough clinical
                    evaluation via secure video consultation.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
                  <div
                    className="flex items-center justify-center h-12 w-12 sm:h-14 sm:w-14 rounded-xl font-bold text-xl sm:text-2xl"
                    style={{
                      backgroundColor: "#e0f2fe",
                      color: primaryColor,
                    }}
                  >
                    3
                  </div>
                </div>
                <div className="mt-4 sm:mt-6">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                    Diagnosis & Treatment Plan
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-500">
                    Receive your confirmed diagnosis with detailed treatment
                    recommendations, including prescription guidance where
                    appropriate.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="pricing" className="py-12 sm:py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900">
              Complete Package - $1,399
            </h2>
            <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600">
              Everything you need for accurate ADHD diagnosis and treatment
              guidance
            </p>

            <div className="mt-12 sm:mt-16 max-w-2xl mx-auto bg-white border border-sky-200 rounded-2xl p-6 sm:p-8 text-left">
              <div className="text-center">
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  Comprehensive ADHD Assessment
                </h3>
                <p
                  className="text-4xl sm:text-5xl font-semibold mt-3 sm:mt-4"
                  style={{ color: primaryColor }}
                >
                  $1,399
                </p>
                <p className="mt-2 text-xs sm:text-sm text-gray-500">
                  Complete process from start to finish in 14 days
                </p>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                  OR AfterPay 4 payments of{" "}
                  <span style={{ color: primaryColor, fontWeight: "bold" }}>
                    $350
                  </span>
                </p>
              </div>

              <ul className="mt-6 sm:mt-8 space-y-3 sm:space-y-4 text-xs sm:text-sm text-gray-900">
                <li className="flex items-start">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                  <span>
                    <span className="text-gray-900">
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
                    className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                  <span>
                    <span className="text-gray-900">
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
                    className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                  <span>
                    <span className="text-gray-900">Confirmed Diagnosis</span> -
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
                    className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                  <span>
                    <span className="text-gray-900">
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
                    className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                  <span>
                    <span className="text-gray-900">14-Day Turnaround</span> -
                    Complete process from start to finish
                  </span>
                </li>
              </ul>

              <div className="mt-6 sm:mt-8 flex items-start text-xs sm:text-sm">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 sm:h-5 sm:w-5 text-red-500 mr-2 sm:mr-3 flex-shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="m15 9-6 6"></path>
                  <path d="m9 9 6 6"></path>
                </svg>
                <p className="text-gray-500">
                  Please note: Our services are privately billed and not
                  eligible for Medicare rebates or private health insurance
                  claims.
                </p>
              </div>

              <div className="mt-6 sm:mt-8">
                <button
                  className="w-full text-white font-semibold px-4 sm:px-6 py-3 sm:py-4 rounded-lg shadow-md transition duration-200 text-sm sm:text-base"
                  style={{
                    background: "linear-gradient(135deg, #2e86ab, #48cae4)",
                  }}
                  onClick={() => navigate("/doctor_list")}
                >
                  Book Assessment Now
                </button>
              </div>
            </div>
          </div>
        </section>
        <section id="about" className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 md:gap-16 items-center">
              <div className="text-left order-2 md:order-1">
                <span
                  className="inline-block bg-primary/10 border text-xs sm:text-sm font-medium px-3 sm:px-4 py-1 rounded-full shadow-sm tracking-tight"
                  style={{
                    borderColor: primaryColor,
                    color: primaryColor,
                    letterSpacing: 0.1,
                  }}
                >
                  Clinic Director and Chief Medical Officer
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mt-3 sm:mt-4">
                  Clinical Associate Professor John AM Gall
                </h2>
                <p className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-600">
                  Professor Gall brings unparalleled expertise to ADHDRapidCare
                  with his extensive background in pediatric medicine, forensic
                  pathology, and clinical leadership. His commitment to medical
                  excellence and ethical practice ensures that every patient
                  receives the highest standard of care.
                </p>

                <div className="mt-6 sm:mt-8">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                    Academic Qualifications
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-8 mt-3 sm:mt-4 text-sm sm:text-base text-gray-900">
                    <ul className="space-y-1 sm:space-y-2 list-disc list-inside">
                      <li>BSc (Hons)</li>
                      <li>PhD</li>
                      <li>FFCFM (RCPA)</li>
                      <li>DMJ (Clin & Path)</li>
                    </ul>
                    <ul className="space-y-1 sm:space-y-2 list-disc list-inside">
                      <li>MB, BS</li>
                      <li>FFFLM (RCP Lond)</li>
                      <li>RCPathME</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 sm:mt-8">
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
                    Current Leadership Positions
                  </h3>
                  <ul className="mt-3 sm:mt-4 space-y-1 sm:space-y-2 text-xs sm:text-sm text-gray-600 list-disc list-inside">
                    <li>
                      Consultant Forensic Physician, Department of Paediatrics,
                      The University of Melbourne
                    </li>
                    <li>Victorian Forensic Paediatric Medical Service</li>
                    <li>
                      Governor, Milton Keynes University Hospital NHS Trust
                    </li>
                    <li>
                      Medical Examiner, London North West University Healthcare
                      NHS Trust
                    </li>
                    <li>
                      Expert Witness Lead, Faculty of Forensic and Legal
                      Medicine
                    </li>
                  </ul>
                </div>
              </div>

              <div className="md:pr-14 order-1 md:order-2">
                <div className="relative">
                  <img
                    src="https://wzlralxs.manus.space/assets/professor_gall_enhanced-xNSAAKeL.jpg"
                    alt="Professor John AM Gall"
                    className="rounded-2xl shadow-xl w-full"
                  />
                  <div className="absolute bottom-[-25px] sm:bottom-[-35px] right-[-10px] sm:right-[-15px]">
                    <div
                      className="text-white text-center text-xs sm:text-sm font-semibold px-3 sm:px-4 py-3 sm:py-4 rounded-lg shadow-md"
                      style={{ backgroundColor: primaryColor }}
                    >
                      <p>International</p>
                      <p className="font-light">Medical Expert</p>
                    </div>
                  </div>
                </div>
                <p className="text-gray-500 mt-4 text-center text-xs sm:text-sm">
                  ADHDRapidCare Clinic Director
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="py-12 sm:py-16 md:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900">
                AI-Supported Clinical Workflow
              </h2>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600 max-w-3xl mx-auto px-2">
                Our smart diagnostic technology enhances traditional assessment
                methods without replacing the essential human expertise of our
                qualified psychiatrists
              </p>
            </div>
            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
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
                    className="h-10 w-10 sm:h-12 sm:w-12"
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
                </div>
                <h3 className="mt-4 sm:mt-6 text-sm sm:text-base font-semibold text-gray-900">
                  Comprehensive Pre-Assessment Using Validated Tools
                </h3>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                  Advanced algorithms guide patients through evidence-based
                  assessment questionnaires, ensuring complete and accurate data
                  collection while reducing assessment time.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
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
                    className="h-10 w-10 sm:h-12 sm:w-12"
                    style={{ color: primaryColor }}
                    aria-hidden="true"
                  >
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <path d="M16 3.128a4 4 0 0 1 0 7.744"></path>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                  </svg>
                </div>
                <h3 className="mt-4 sm:mt-6 text-sm sm:text-base font-semibold text-gray-900">
                  Diagnosis Confirmed Via One-on-One Consultation
                </h3>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                  Every diagnosis is confirmed through direct consultation with
                  a qualified psychiatrist who reviews all assessment data and
                  conducts a thorough clinical evaluation.
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200">
                <div className="flex-shrink-0">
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
                    className="h-10 w-10 sm:h-12 sm:w-12"
                    style={{ color: primaryColor }}
                    aria-hidden="true"
                  >
                    <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
                    <path d="m9 11 3 3L22 4"></path>
                  </svg>
                </div>
                <h3 className="mt-4 sm:mt-6 text-sm sm:text-base font-semibold text-gray-900">
                  Treatment Recommendations and Prescribing Advice
                </h3>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
                  Where appropriate, our psychiatrists provide detailed
                  treatment recommendations and prescribing guidance based on
                  current medical guidelines and best practices.
                </p>
              </div>
            </div>
          </div>
        </section>
        <section className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900">
                Medical Compliance & Professional Standards
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 text-center">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                  Professional Standards
                </h3>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">
                  All medical consultations are conducted by psychiatrists
                  registered with AHPRA (Australian Health Practitioner
                  Regulation Agency) or GMC (General Medical Council). Diagnosis
                  and treatment are provided in accordance with state and
                  national medical guidelines.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-6 sm:p-8  border border-gray-200 text-center">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                  Privacy & Security
                </h3>
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">
                  Patient information is protected according to HIPAA standards
                  with end-to-end encryption for all communications. Our secure
                  platform ensures complete confidentiality throughout the
                  assessment process.
                </p>
              </div>
            </div>
            <div className="mt-8 sm:mt-12 bg-gray-100/70 p-3 sm:p-4 rounded-lg">
              <p className="text-gray-700 text-center text-xs sm:text-sm">
                Please note: Our services are privately billed and not eligible
                for Medicare rebates or private health insurance claims.
              </p>
            </div>
          </div>
        </section>
        <section id="contact" className="py-12 sm:py-16 md:py-20 bg-gray-50">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold text-gray-900">
                Get Started Today
              </h2>
              <p className="mt-3 sm:mt-4 text-base sm:text-lg text-gray-600">
                Ready to begin your ADHD assessment journey?
              </p>
            </div>
            <div className="mt-12 sm:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Online Booking Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 text-center flex flex-col">
                <BsCalendarEvent
                  className="text-3xl sm:text-4xl mx-auto mb-3 sm:mb-4"
                  style={{ color: primaryColor }}
                />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
                  Online Booking
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-600 flex-grow">
                  Available 24/7 through our secure booking platform
                </p>
                <button
                  className="mt-4 sm:mt-6 w-full text-white font-semibold px-4 sm:px-6 py-3 rounded-lg shadow transition duration-200 text-sm sm:text-base"
                  style={{
                    background: "linear-gradient(135deg, #2e86ab, #48cae4)",
                  }}
                  onClick={() => navigate("/doctor_list")}
                >
                  Book Now
                </button>
              </div>

              {/* Phone Consultation Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 text-center flex flex-col">
                <BsTelephone
                  className="text-3xl sm:text-4xl mx-auto mb-3 sm:mb-4"
                  style={{ color: primaryColor }}
                />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
                  Phone Consultation
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-600 flex-grow">
                  1-800-ADHD-CARE
                  <br />
                  (1-800-234-3227)
                </p>
                <button
                  className="mt-4 sm:mt-6 w-full bg-white border border-gray-300 text-gray-700 font-semibold px-4 sm:px-6 py-3 rounded-lg shadow transition duration-200 text-sm sm:text-base"
                  style={{
                    backgroundColor: "white",
                    color: "#374151",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = primaryColor;
                    e.target.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "white";
                    e.target.style.color = "#374151";
                  }}
                >
                  Call Now
                </button>
              </div>

              {/* Email Support Card */}
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 text-center flex flex-col">
                <BsEnvelope
                  className="text-3xl sm:text-4xl mx-auto mb-3 sm:mb-4"
                  style={{ color: primaryColor }}
                />
                <h3 className="text-lg sm:text-xl font-semibold text-gray-800">
                  Email Support
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-600 flex-grow">
                  info@adhdrapidcare.com
                </p>
                <button
                  className="mt-4 sm:mt-6 w-full bg-white border border-gray-300 text-gray-700 font-semibold px-4 sm:px-6 py-3 rounded-lg shadow transition duration-200 text-sm sm:text-base"
                  style={{
                    backgroundColor: "white",
                    color: "#374151",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = primaryColor;
                    e.target.style.color = "white";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = "white";
                    e.target.style.color = "#374151";
                  }}
                >
                  Send Email
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
      {/* Decorative background pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "url(/public/images/SVG%20(13).svg) no-repeat right top",
          opacity: 0.08,
          zIndex: 0,
        }}
        hidden
      />
      <Footer />
    </div>
  );
};

export default LandingPage;
