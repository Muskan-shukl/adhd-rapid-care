import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Users, TrendingUp, Clock, Heart, Shield, CheckCircle, ArrowLeft } from 'lucide-react';

function AboutADHD() {
  const marineBlue = '#1e5f74'; // Dark marine blue color
  const marineBlueDark = '#164a5a'; // Even darker for hover states
  const lightBlue = '#5fb3d4'; 
  const navigate = useNavigate();

  const stats = [
    { icon: <Users className="w-8 h-8" />, number: "5-7%", text: "of children have ADHD", bgColor: "bg-blue-100", textColor: "text-blue-600" },
    { icon: <TrendingUp className="w-8 h-8" />, number: "2.5-5%", text: "of adults have ADHD", bgColor: "bg-green-100", textColor: "text-green-600" },
    { icon: <Clock className="w-8 h-8" />, number: "24-29", text: "months public wait time", bgColor: "bg-yellow-100", textColor: "text-yellow-600" },
    { icon: <Heart className="w-8 h-8" />, number: "Life-changing", text: "when properly treated", bgColor: "bg-red-100", textColor: "text-red-600" }
  ];

  const symptoms = [
    {
      title: "1. Inattention",
      items: [
        "Easily distracted",
        "Forgetful",
        "Struggles to follow instructions",
        "Disorganised"
      ]
    },
    {
      title: "2. Hyperactivity",
      items: [
        "Fidgets or squirms",
        "Talks a lot",
        "Always on the go"
      ]
    },
    {
      title: "3. Impulsivity",
      items: [
        "Interrupts others",
        "Can't wait for turns",
        "Acts without thinking"
      ]
    }
  ];

  const treatments = [
    {
      title: "Medication",
      description: "Stimulants (like Ritalin or Vyvanse) or non-stimulants"
    },
    {
      title: "Therapy",
      description: "Cognitive Behavioural Therapy (CBT), coaching, or counselling"
    },
    {
      title: "Lifestyle Adjustments",
      description: "Exercise, sleep routines, diet, and structure"
    },
    {
      title: "Education & Support",
      description: "Learning more about ADHD helps a lot"
    }
  ];

  return (
    
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-4 px-6 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Brain className="h-8 w-8" style={{ color: lightBlue }} />
          <span className="text-2xl font-bold">
            <span style={{ color: lightBlue }}>ADHD</span>
            <span style={{ color: marineBlue }}>RapidCare</span>
          </span>
        </div>

        <button
          onClick={() => navigate('/')}
          className="border border-black text-black bg-white px-4 py-2 rounded-md flex items-center gap-2 hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </header>


      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-center py-20 px-4">
      
        <Brain className="w-16 h-16 mb-4 mx-auto" />
        <h1 className="text-4xl md:text-5xl font-bold mb-6">About ADHD</h1>
        <p className="max-w-3xl mx-auto text-lg">
          Your comprehensive guide to understanding Attention-Deficit/Hyperactivity Disorder. 
          Clear answers to your questions in simple, easy-to-understand language.
        </p>
      </section>

      {/* Stats Section */}
      <section className="bg-gray-50 py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className={`${stat.bgColor} ${stat.textColor} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                {stat.icon}
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-2">{stat.number}</div>
              <div className="text-gray-600 text-sm">{stat.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-16">
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">What is ADHD?</h2>
          <p className="text-gray-600 mb-4">
            ADHD stands for Attention-Deficit/Hyperactivity Disorder. It's a neurodevelopmental condition 
            that affects how people think, focus, and behave. People with ADHD may struggle with attention, 
            staying still, or controlling impulses.
          </p>
          <p className="font-semibold text-gray-900">
            It's not a sign of laziness or bad parenting—it's a recognised medical condition.
          </p>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Is ADHD Real?</h2>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-r-lg">
            <p className="text-gray-800">
              <strong>Yes, ADHD is real.</strong> It is recognised by major medical organisations like the 
              World Health Organization and the Australian Psychological Society. Brain scans and research 
              studies show clear differences in how the brains of people with ADHD work.
            </p>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">What Are the Symptoms of ADHD?</h2>
          <p className="text-gray-600 mb-8">Symptoms usually fall into three categories:</p>
          
          <div className="grid md:grid-cols-3 gap-6">
            {symptoms.map((category, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-4">{category.title}</h4>
                <ul className="space-y-2">
                  {category.items.map((item, itemIndex) => (
                    <li key={itemIndex} className="text-gray-600 flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">What Are the Treatments?</h2>
          <p className="text-gray-600 mb-8">Treatment usually includes a mix of the following:</p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {treatments.map((treatment, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-xl p-6">
                <h4 className="font-semibold text-gray-900 mb-2">{treatment.title}</h4>
                <p className="text-gray-600">{treatment.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-2xl p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="mb-8 text-lg">
            Don't wait months for an assessment. Get your ADHD diagnosis in 14 days with ongoing support for life.
          </p>
          <button
            onClick={() => navigate('/care-plan')}
            className="bg-[#22c55e] hover:bg-[#1ea34a] text-white px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
          >
            See Care Plan
          </button>
        </section>
      </main>
    </div>
  );
}

export default AboutADHD; 