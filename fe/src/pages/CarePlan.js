import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Calendar, MessageSquare, Shield, Heart, CheckCircle, Clock, Users, Smartphone, BarChart3, Video, User, ArrowRight, Star } from 'lucide-react';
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
    <div className="min-h-screen bg-white">
      {/* Header */}
          <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <Brain className="h-8 w-8" style={{color: lightBlue}} />
            <span className="text-2xl font-bold">
              <span style={{color: lightBlue}}>ADHD</span>
              <span style={{color: marineBlue}}>RapidCare</span>
            </span>
          </div>
          <nav className="hidden md:flex space-x-8">
            <button 
              className="text-gray-600 transition-colors hover:text-[#1e5f74]" 
              onClick={() => navigate('/about-adhd')}
            >
              About ADHD
            </button>
            <button 
              className="text-gray-600 transition-colors hover:text-[#1e5f74]" 
              onClick={() => navigate('/care-plan')}
            >
              Care Plan
            </button>
            <button 
              className="text-gray-600 transition-colors hover:text-[#1e5f74]" 
                          onClick={() => navigate('/medications')}
            >
              Medications
            </button>
          </nav>
          <button 
            className="text-white px-4 py-2 rounded-md transition-colors"
            style={{backgroundColor: marineBlue}}
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </header>

      {/* Hero Section */}
          <section className="py-20" style={{ background: 'linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)' }}>
              <div className="container text-center text-white">
                  <Brain className="h-16 w-16 mx-auto mb-6" />
                  <h1 className="text-5xl font-bold mb-4">About ADHD</h1>
                  <p className="text-xl opacity-90 max-w-3xl mx-auto">
                      Your comprehensive guide to understanding Attention-Deficit/Hyperactivity Disorder.
                      Clear answers to your questions in simple, easy-to-understand language.
                  </p>
              </div>
          </section>
      {/* Features Grid */}
      <section className="py-20 px-4 bg-gray-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-[#1e293b] mb-4">Care Plan Features</h2>
            <p className="text-lg text-gray-600">Comprehensive ADHD care designed for your ongoing comfort and success</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            {/* SMS Monitoring */}
                      {/* Weekly SMS Monitoring */}
                      <div className="text-center ">
                          <div className="bg-blue-100/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                              <div className=" mx-auto mb-4 flex items-center justify-center bg-blue-200 rounded-full p-4">
                                  <Smartphone className="w-12 h-12 text-blue-500" />
                                  </div>
                          </div>
                          <h3 className="text-lg font-semibold text-[#1e293b] mb-2">Weekly SMS Monitoring</h3>
                          <p className="text-gray-600 text-sm">Regular check-ins via smart SMS</p>
                      </div>

                      {/* AI Reports */}
                      <div className="text-center">
                          <div className="bg-green-100/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                              <div className=" mx-auto mb-4 flex items-center justify-center bg-green-200 rounded-full p-4">
                              <BarChart3 className="w-12 h-12 text-green-500" />
                              </div>
                          </div>
                          <h3 className="text-lg font-semibold text-[#1e293b] mb-2">AI Reports</h3>
                          <p className="text-gray-600 text-sm">Intelligent analysis of your progress</p>
                      </div>

                      {/* Monthly Meeting */}
                      <div className="text-center">
                          <div className="bg-purple-100/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                              <div className=" mx-auto mb-4 flex items-center justify-center bg-purple-200 rounded-full p-4">
                              <Video className="w-12 h-12 text-purple-500" />
                              </div>
                              </div>
                          <h3 className="text-lg font-semibold text-[#1e293b] mb-2">Monthly Personal Meeting</h3>
                          <p className="text-gray-600 text-sm">Video or phone session with<br />qualified nurse</p>
                      </div>

            
            {/* ADHD Nurse */}
            <div className="text-center">
                          <div className="bg-orange-100/50 p-6 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                              <div className=" mx-auto mb-4 flex items-center justify-center bg-yellow-200 rounded-full p-4">
                                  <User className="w-12 h-12 text-yellow-600" />
                                  </div>
              </div>
              <h3 className="text-lg font-semibold text-[#1e293b] mb-2">ADHD Trained Nurse</h3>
              <p className="text-gray-600 text-sm">Specialist expertise you can trust</p>
            </div>
          </div>

          {/* Additional Features Box */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Escalation */}
              <div className="flex items-start">
                <div className="bg-green-100/50 p-3 rounded-full mr-4 flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-[#1e293b]">Escalation if needed</h4>
                  <p className="text-gray-600 text-sm">Direct access to specialists when required</p>
                </div>
              </div>
              
              {/* Personalised Service */}
              <div className="flex items-start">
                <div className="bg-green-100/50 p-3 rounded-full mr-4 flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-[#1e293b]">Personalised & private service</h4>
                  <p className="text-gray-600 text-sm">Tailored care that respects your privacy</p>
                </div>
              </div>
              
              {/* Price */}
              <div className="flex items-start">
                <div className="bg-green-100/50 p-3 rounded-full mr-4 flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-[#1e293b]">$79 per month (or $20 per week)</h4>
                  <p className="text-gray-600 text-sm">Subscription – automatically renews until cancelled</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SMS Monitoring Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-12">
            <Smartphone className="w-16 h-16 mx-auto mb-8 text-blue-600" />
            <h2 className="text-4xl font-bold text-gray-800 mb-6">Smart SMS Monitoring</h2>
            <p className="text-xl mb-12" style={{color: marineBlue}}>Regular, structured monitoring every week</p>
          </div>
          
          <div className="text-left max-w-3xl mx-auto mb-12">
            <p className="text-lg text-gray-700 mb-8">
              Never slip through the cracks again. While other services leave you waiting months 
              between appointments, our revolutionary SMS monitoring keeps you connected{' '}
              <strong>every single week</strong>.
            </p>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-10 mb-12">
            <h3 className="text-2xl font-bold text-blue-800 mb-8">How it works:</h3>
            <div className="grid md:grid-cols-2 gap-8 text-left">
              {[
                ['Weekly check-ins', 'via simple SMS questions'],
                ['AI analysis', 'tracks your patterns and progress'],
                ['Personalized insights', 'delivered to your dedicated nurse'],
                ['Proactive support', 'when you need it most']
              ].map(([title, desc], i) => (
                <div key={i} className="flex items-start">
                  <div className="bg-blue-100 p-3 rounded-full mr-6 mt-1">
                    <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{title}</p>
                    <p className="text-gray-600">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-8 mb-12">
            <p className="text-lg text-gray-700 mb-6">
              <strong>The result?</strong> Your monthly nurse session becomes a{' '}
              <strong>powerful focused discussion</strong>- not generic questions, but targeted support based on{' '}
              <strong>your real-world data</strong>.
            </p>
            <p className="text-lg text-gray-700">
              This is healthcare that <strong>actually keeps</strong> up with your life. Finally, someone 
              who notices when you're struggling before you <strong>have to</strong> ask for help.
            </p>
          </div>
          
          <div className="bg-yellow-50 rounded-lg p-8">
            <p className="text-lg font-semibold text-gray-800 mb-3">
              No other ADHD service offers this level of continuous monitoring.
            </p>
            <p className="text-lg text-gray-700">
              Your care plan. Your progress. Every week.
            </p>
          </div>
        </div>
      </section>

      {/* Why Ongoing Monitoring is Essential */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#1e293b] mb-6">Why Ongoing Monitoring is Essential</h2>
            <p className="text-lg text-gray-600 mb-8">
              Once patients are diagnosed and begin treatment, ongoing monitoring is essential for legal, clinical, and safety reasons.
            </p>
            
            <div className="bg-red-50 border-l-4 border-red-500 p-6 mb-16 max-w-4xl mx-auto text-left">
              <p className="text-lg font-semibold text-red-700">
                By Law: As long as you are being treated for ADHD you must be monitored.
              </p>
            </div>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Legal Compliance */}
            <div className="bg-blue-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <Shield className="w-12 h-12 mx-auto text-blue-500" />
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-4">Legal Compliance</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Regular monitoring ensures compliance with state-based prescribing regulations for 
                Schedule 8 medications, which require documented follow-up.
              </p>
            </div>
            
            {/* Clinical Assessment */}
            <div className="bg-green-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <BarChart3 className="w-12 h-12 mx-auto text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-4">Clinical Assessment</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Ongoing reviews allow for accurate assessment of treatment efficacy and 
                timely adjustments to medication or dosage.
              </p>
            </div>
            
            {/* Safety Monitoring */}
            <div className="bg-purple-50 rounded-lg p-8 text-center">
              <div className="mb-6">
                <Heart className="w-12 h-12 mx-auto text-purple-500" />
              </div>
              <h3 className="text-xl font-bold text-[#1e293b] mb-4">Safety Monitoring</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Continuous oversight helps detect and manage side effects, misuse, or any 
                emerging mental health risks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Consultation Symptom Check-in */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          {/* Icon and Title */}
          <div className="mb-12">
            <div className="bg-purple-100 rounded-full w-24 h-24 mx-auto mb-8 flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-[#1e293b] mb-6">Pre-Consultation Symptom Check-in</h2>
            <p className="text-gray-600 text-lg mb-16 max-w-3xl mx-auto">
              Each month before your monthly meeting you will complete a short AI-guided form, which will 
              take you 5-10 minutes. This will be available to the nurse before they meet with you.
            </p>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Left Column - Process List */}
            <div className="text-left">
              <h3 className="text-2xl font-bold text-purple-600 mb-8">Simple & Quick Process</h3>
              <div className="space-y-6">
                {[
                  'Complete before each monthly consultation',
                  'Takes only 5-10 minutes to complete',
                  'AI-guided questions for accuracy',
                  'Results shared with your nurse beforehand'
                ].map((text, index) => (
                  <div key={index} className="flex items-start">
                    <div className="bg-purple-100 p-2 rounded-full mr-4 flex-shrink-0">
                      <CheckCircle className="w-5 h-5 text-purple-600" />
                    </div>
                    <p className="text-gray-600">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column - Time Display */}
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-24 h-24 mx-auto mb-8 flex items-center justify-center">
                <Clock className="w-12 h-12 text-purple-600" />
              </div>
              <div className="text-6xl font-bold text-purple-600 mb-2">5-10</div>
              <div className="text-2xl font-semibold text-purple-600 mb-2">Minutes</div>
              <p className="text-gray-600">Monthly check-in form</p>
            </div>
          </div>
        </div>
      </section>
          {/* Insurance & Rebates */}
          <section className="py-20 px-4 bg-gray-50">
              <div className="max-w-4xl mx-auto">
                  {/* Header */}
                  <div className="text-center mb-16">
                      <div className="bg-blue-100 rounded-full w-16 h-16 mx-auto mb-6 flex items-center justify-center">
                          <Shield className="w-8 h-8 text-blue-600" />
                      </div>
                      <h2 className="text-3xl font-bold text-[#1e293b]">Insurance & Rebates</h2>
                  </div>

                  {/* Cards Container */}
                  <div className="grid md:grid-cols-2 gap-8">
                      {/* Private Health Insurance Card */}
                      <div className="bg-[#F0FFF4] border-2 border-[#E2F7E9] rounded-2xl p-8">
                          <div className="text-center mb-6">
                              <div className="bg-green-100 rounded-full w-12 h-12 mx-auto mb-4 flex items-center justify-center">
                                  <CheckCircle className="w-6 h-6 text-green-600" />
                              </div>
                              <h3 className="text-xl font-bold text-[#1e293b] mb-2">Private Health Insurance</h3>
                          </div>
                          <p className="text-gray-600 text-center">
                              You can claim this service back through your private health insurance. Check with your provider
                              for specific rebate amounts.
                          </p>
                      </div>

                      {/* Medicare Card */}
                      <div className="bg-[#FFF5F5] border-2 border-[#FFE5E5] rounded-2xl p-8">
                          <div className="text-center mb-6">
                              <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center bg-red-100 rounded-full">
                                  <span className="text-3xl text-red-600">✗</span>
                              </div>
                              <h3 className="text-xl font-bold text-[#1e293b] mb-2">Medicare</h3>
                          </div>
                          <p className="text-gray-600 text-center">
                              This service cannot be claimed through Medicare. However, private insurance may provide
                              significant rebates.
                          </p>
                      </div>
                  </div>
              </div>
          </section>
      {/* Choose Your Plan Section */}
      <section className="py-20 px-4 text-white" style={{background: `linear-gradient(135deg, ${originalGreen} 0%, ${originalGreenDark} 100%)`}}>
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Your Plan</h2>
          <p className="text-xl mb-16">Select the payment option that works best for you</p>
          
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {/* Weekly Plan */}
            <div className="bg-white bg-opacity-10 rounded-lg p-8 border-2 border-white border-opacity-30">
              <div className="text-4xl font-bold mb-4">$20/week</div>
              <p className="text-lg mb-8">Flexible weekly payment</p>
              <button 
                className={`w-full bg-white text-green-600 hover:bg-gray-100 font-semibold py-3 px-6 text-lg rounded-lg transition-colors ${loading === 'weekly' ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => handlePlanSelection('weekly')}
                disabled={loading === 'weekly'}
              >
                {loading === 'weekly' ? 'Processing...' : 'Pay Weekly – Start Now'}
              </button>
            </div>
            
            {/* Monthly Plan */}
            <div className="bg-white bg-opacity-10 rounded-lg p-8 border-2 border-white border-opacity-30 relative">
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-yellow-400 text-black px-4 py-2 rounded-full text-sm font-bold">
                  BEST VALUE
                </span>
              </div>
              <div className="text-4xl font-bold mb-4">$79/month</div>
              <p className="text-lg mb-8">Single monthly payment</p>
              <button 
                className={`w-full bg-white text-green-600 hover:bg-gray-100 font-semibold py-3 px-6 text-lg rounded-lg transition-colors ${loading === 'monthly' ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => handlePlanSelection('monthly')}
                disabled={loading === 'monthly'}
              >
                {loading === 'monthly' ? 'Processing...' : 'Pay Monthly – Start Now'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-100 bg-opacity-20 border border-red-200 border-opacity-20 rounded-lg text-white text-center">
              {error}
            </div>
          )}
          
                  <div className="bg-white bg-opacity-10 rounded-lg p-8 max-w-2xl mx-auto">
                      <Users className="w-12 h-12 mx-auto mb-6 text-white" />
                      <h3 className="text-2xl font-bold mb-4">Our Qualified ADHD Nurses</h3>
                      <p className="text-lg">
                          All our nurses are highly qualified professionals with specialized ADHD training.
                          You can trust in their expertise and dedication to your care.
                      </p>
                  </div>
        </div>
      </section>

      
    </div>
  );
}

export default CarePlan; 