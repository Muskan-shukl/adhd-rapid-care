import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Footer from "./landing/Footer"
import { Brain, Calendar, MessageSquare, Shield, Heart, CheckCircle, Clock, Users, Smartphone, BarChart3, Video, User, ArrowRight, Star, FileText } from 'lucide-react';
import { paymentAPI, handleAPIError } from '../services/api';

function CarePlan() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Colors
  const marineBlue = '#1e5f74';
  const marineBlueDark = '#164a5a';
  const lightBlue = '#5fb3d4';
  const originalGreen = '#22c55e';
  const originalGreenDark = '#16a34a';

  const plans = [
    {
      id: 'weekly',
      price: '$20',
      period: '/week',
      priceId: 'price_1RnJRDFRtxUdrNGCKCvbUIug',
      isBestValue: false
    },
    {
      id: 'monthly',
      price: '$79',
      period: '/month',
      priceId: 'price_1RmE7QFRtxUdrNGCJ44NM9fJ',
      isBestValue: true
    }
  ];

  const handlePlanSelection = async (planId) => {
    try {
      setLoading(planId);
      setError('');

      const plan = plans.find(p => p.id === planId);
      const paymentResult = await paymentAPI.createCheckoutSession({
        priceId: plan.priceId,
        successUrl: `${process.env.FRONTEND_URL || 'https://adhd.algofolks.com'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${window.location.origin}/payment/cancel`
      });

      window.location.href = paymentResult.url;
    } catch (err) {
      setError(handleAPIError(err, 'Payment initialization failed. Please try again.'));
      setLoading(false);
    }
  };

  return (
    <>
    <div className="min-h-screen bg-white">
     {/* Header */}
           <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4  border-b border-black flex justify-between items-center ">
          <div className="flex items-center space-x-2 cursor-pointer container mx-auto px-4" onClick={() => navigate('/')}>
             
               <Brain className="h-8 w-8" style={{ color: lightBlue }} />
               <span className="text-2xl font-bold">
                 <span style={{ color: lightBlue }}>ADHD</span>
                 <span style={{ color: marineBlue }}>RapidCare</span>
               </span>
             </div>
     
            
           </header>

      {/* Hero Section */}
      <section 
        className="py-20 text-white text-center" 
        style={{ 
          '--tw-gradient-from': '#16a34a',
          '--tw-gradient-to': '#0d9488',
          '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
          backgroundImage: 'linear-gradient(to right, var(--tw-gradient-stops))'
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center">
            <Calendar className="h-16 w-16 mb-6 text-white" strokeWidth={1.5} />
            <h1 className="text-4xl sm:text-5xl font-bold mb-3">ADHD Care Plan</h1>
            <p className="text-xl mb-10">Monthly Subscription Monitoring Care Plan – ZERO COST TO YOU</p>
            
            {/* Bulk Billed Card */}
            <div className="w-full max-w-3xl mx-auto">
              <div className="bg-white bg-opacity-20 rounded-2xl p-8 shadow-lg">
                <h2 className="text-3xl font-bold mb-3">Bulk Billed</h2>
                <p className="text-lg">We bill Medicare $129.95 direct - You Pay Nothing!</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Ongoing Monitoring Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Why Ongoing Monitoring is Essential</h2>
            <p className="text-lg text-gray-600 mb-8">
              Once patients are diagnosed and begin treatment, ongoing monitoring is essential for legal, clinical,
              and safety reasons.
            </p>

            {/* Legal Notice */}
            <div className="bg-red-50 border-l-4 border-red-500 p-6 mb-16 max-w-4xl mx-auto text-left">
              <p className="text-lg font-semibold text-red-700">
                By Law: As long as you are being treated for ADHD you must be monitored.
              </p>
            </div>
          </div>

          {/* Three Cards Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Legal Compliance Card */}
            <div className="bg-blue-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <Shield className="w-12 h-12 mx-auto text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-blue-600 mb-4">Legal Compliance</h3>
              <p className="text-blue-600 text-sm leading-relaxed">
                Regular monitoring ensures compliance with state-based prescribing regulations
                for Schedule 8 medications, which require documented follow-up.
              </p>
            </div>

            {/* Clinical Assessment Card */}
            <div className="bg-green-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <BarChart3 className="w-12 h-12 mx-auto text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-green-600 mb-4">Clinical Assessment</h3>
              <p className="text-green-600 text-sm leading-relaxed">
                Ongoing reviews allow for accurate assessment of treatment efficacy and
                timely adjustments to medication or dosage.
              </p>
            </div>

            {/* Safety Monitoring Card */}
            <div className="bg-purple-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <Heart className="w-12 h-12 mx-auto text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-purple-600 mb-4">Safety Monitoring</h3>
              <p className="text-purple-600 text-sm leading-relaxed">
                Continuous oversight helps detect and manage side effects, misuse, or any
                emerging mental health risks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Free Monitoring Care Plan Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Our Free Monitoring Care Plan</h2>
          
          <div className="grid md:grid-cols-2 gap-12">
            {/* Left Column - Monitoring Features */}
            <div className="space-y-8">
              {/* Side Effects Tracking */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Side Effects Tracking</h3>
                  <p className="text-gray-600">Comprehensive monitoring of medication side effects and patient response</p>
                </div>
              </div>

              {/* Compliance Review */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Compliance Review</h3>
                  <p className="text-gray-600">Regular assessment of medication adherence and treatment compliance</p>
                </div>
              </div>

              {/* Issue Logging */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Issue Logging</h3>
                  <p className="text-gray-600">Documentation and tracking of any concerns or complications</p>
                </div>
              </div>

              {/* Prescription Management */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Prescription Management</h3>
                  <p className="text-gray-600">Repeat prescription handling and dosage adjustment requests</p>
                </div>
              </div>

              {/* Psychiatrist Escalation */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Psychiatrist Escalation</h3>
                  <p className="text-gray-600">Direct escalation to psychiatrist when specialized intervention is needed</p>
                </div>
              </div>
            </div>

            {/* Right Column - Monthly Consultation */}
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <div className="flex justify-center mb-6">
                <Clock className="w-16 h-16 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">Monthly Consultation</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <span className="text-gray-600 font-semibold">Duration:</span>
                  <span className=" text-gray-600 text-base">15 minutes</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <span className="text-gray-600 font-semibold">Frequency:</span>
                  <span className="text-gray-600 text-base">Every month</span>
                </div>
                <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                  <span className="text-gray-600 font-semibold">Clinician:</span>
                  <span className="text-gray-600 text-base">Mental health nurse</span>
                </div>
                <div className="flex justify-between items-center pb-4">
                  <span className="text-gray-600 font-semibold">Format:</span>
                  <span className=" text-gray-600 text-base">Video consultation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Consultation Symptom Check-in Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon and Title */}
          <div className="mb-12">
            <div className="bg-purple-100 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
              <FileText className="w-8 h-8 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Pre-Consultation Symptom Check-in</h2>
            <p className="text-gray-600 text-lg mb-16">
              Each month before your monthly meeting you will complete a short AI-guided form, which will take 
              you 5-10 minutes. This will be available to the nurse before they meet with you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 items-center bg-purple-50 rounded-2xl px-10 py-8">
            {/* Left Column - Process List */}
            <div className="text-left">
              <h3 className="text-lg font-semibold text-purple-700 mb-6">Simple & Quick Process</h3>
              <div className="space-y-4">
                {[
                  'Complete before each monthly consultation',
                  'Takes only 5-10 minutes to complete',
                  'AI-guided questions for accuracy',
                  'Results shared with your nurse beforehand'
                ].map((text, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-5 h-5 mt-1 flex-shrink-0 text-purple-600">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <p className="text-sm text-purple-700">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Time Box */}
            <div className="bg-white rounded-xl px-10 py-8 shadow-md text-center">
              <Clock className="w-10 h-10 text-purple-600 mx-auto mb-3" />
              <div className="text-3xl font-bold text-purple-700 mb-1">5–10</div>
              <div className="text-sm font-medium text-purple-600 mb-1">Minutes</div>
              <p className="text-gray-500 text-sm">Monthly check-in form</p>
            </div>
          </div>

        </div>
      </section>

      {/* Ready to Start Section */}
      <section className="py-20 px-4 text-white" style={{
        '--tw-gradient-from': '#16a34a',
        '--tw-gradient-to': '#0d9488',
        '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
        backgroundImage: 'linear-gradient(to right, var(--tw-gradient-stops))'
      }}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Start Your Care Plan?</h2>
          <p className="text-xl mb-12">
            Begin your ADHD diagnosis journey today and receive ongoing care for life at no additional cost.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              className="px-6 py-3 bg-white text-green-600 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
              onClick={() => navigate('/assessment')}
            >
              Start Your Assessment
            </button>
            <button 
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold border-2 border-white/20 hover:bg-green-800 transition-colors"
              onClick={() => navigate('/pricing')}
            >
              View Pricing Details
            </button>
          </div>
        </div>
      </section>

      </div>
      <Footer/>
    </>
  );
}

export default CarePlan;