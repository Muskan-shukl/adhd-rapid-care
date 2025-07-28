import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Pill, Shield, Zap, ArrowLeft } from 'lucide-react';

function Medications() {
  const marineBlue = '#1e5f74'; // Dark marine blue color
  const lightBlue = '#5fb3d4'; 
  const navigate = useNavigate();

  const stimulantMeds = [
    {
      name: "Methylphenidate",
      brand: "(Ritalin®, Concerta®)",
      description: "Improves focus and reduces hyperactivity by boosting dopamine/noradrenaline. Available in short- and long-acting forms.",
      details: [
        { label: "Duration", value: "3–4 hrs (immediate), 6–12 hrs (extended)" },
        { label: "Effectiveness", value: "High. Often first-line treatment" },
        { label: "Side Effects", value: "Appetite loss, insomnia, headaches, irritability" },
        { label: "Long-term Safety", value: "Safe when monitored; may slightly slow growth" }
      ],
      safety: {
        risk: "Low when used correctly",
        dangers: "Avoid if heart issues; overdose or misuse is serious"
      }
    },
    {
      name: "Dexamphetamine",
      description: "Also boosts dopamine and noradrenaline, similar to methylphenidate but with a slightly different mechanism.",
      details: [
        { label: "Duration", value: "4–6 hrs (immediate release only)" },
        { label: "Effectiveness", value: "High. Some respond better to this than methylphenidate" },
        { label: "Side Effects", value: "Similar to methylphenidate" },
        { label: "Long-term Safety", value: "Safe under supervision. Tolerance possible" }
      ],
      safety: {
        risk: "Low when used as prescribed",
        dangers: "Same cautions as other stimulants"
      }
    },
    {
      name: "Lisdexamfetamine",
      brand: "(Vyvanse®)",
      description: "A long-acting prodrug of dexamphetamine. Taken once daily, offering smoother effect.",
      details: [
        { label: "Duration", value: "12–14 hrs" },
        { label: "Effectiveness", value: "Very high; preferred for full-day coverage" },
        { label: "Side Effects", value: "Similar to other stimulants, often fewer peaks/troughs" },
        { label: "Long-term Safety", value: "Safe with ongoing monitoring" }
      ],
      safety: {
        risk: "Low due to slow release",
        dangers: "Misuse can be dangerous; monitor cardiovascular and psychiatric symptoms"
      }
    }
  ];

  const nonStimulantMeds = [
    {
      name: "Atomoxetine",
      brand: "(Strattera®)",
      description: "A norepinephrine reuptake inhibitor. Often used when stimulants are not tolerated.",
      details: [
        { label: "Use", value: "ADHD with anxiety/tics or preference for non-controlled meds" },
        { label: "Duration", value: "24 hrs per dose after buildup" },
        { label: "Effectiveness", value: "Moderate to high. Works over weeks" },
        { label: "Side Effects", value: "Drowsiness, nausea, mood swings" },
        { label: "Long-term Safety", value: "Generally safe. Rare liver or mood issues—monitor" }
      ],
      safety: {
        risk: "None",
        dangers: "Monitor for liver issues and suicidal thoughts in youth"
      }
    },
    {
      name: "Guanfacine",
      brand: "(Intuniv®)",
      description: "A selective alpha-2A agonist originally used for blood pressure.",
      details: [
        { label: "Use", value: "For hyperactivity, aggression, or sleep issues; often in children" },
        { label: "Duration", value: "24 hrs" },
        { label: "Effectiveness", value: "Moderate. Good for impulsivity, irritability" },
        { label: "Side Effects", value: "Drowsiness, low blood pressure, dizziness" },
        { label: "Long-term Safety", value: "Safe with monitoring. Don't stop suddenly—tapering needed" }
      ],
      safety: {
        risk: "None",
        dangers: "Risk of rebound hypertension if stopped abruptly. Avoid combining with sedatives"
      }
    }
  ];

  const offLabelMeds = [
    {
      name: "Clonidine",
      description: "Similar to guanfacine. Useful for sleep/tics but sedating. Requires cautious dosing."
    },
    {
      name: "Antidepressants",
      description: "e.g. bupropion, TCAs: Occasionally used in adults with ADHD and comorbid depression. Lower effectiveness; more side effects."
    },
    {
      name: "Modafinil",
      description: "Wakefulness drug. May help attention in adults. Not approved for ADHD; avoid in children."
    },
    {
      name: "Others",
      description: "Risperidone (for aggression), melatonin (sleep), and omega-3 (mild benefit) are sometimes used adjunctively."
    }
  ];

  const safetyReminders = [
    "Never take ADHD meds not prescribed to you",
    "Follow dosing strictly; don't mix or increase without approval",
    "Securely store medications to prevent misuse or accidents",
    "Regular follow-ups are essential for dose checks and side effect monitoring",
    "Medication is most effective when combined with behavioral strategies and support"
  ];

  const getLabelColor = (label) => {
    switch (label) {
      case 'Duration':
        return 'border-blue-500 bg-blue-50 text-blue-700';
      case 'Effectiveness':
        return 'border-green-500 bg-green-50 text-green-700';
      case 'Side Effects':
        return 'border-yellow-500 bg-yellow-50 text-yellow-700';
      case 'Long-term Safety':
        return 'border-purple-500 bg-purple-50 text-purple-700';
      case 'Use':
        return 'border-indigo-500 bg-indigo-50 text-indigo-700';
      default:
        return 'border-gray-500 bg-gray-50 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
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
      <section className="bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-center py-16 px-4">
        <Pill className="w-16 h-16 mx-auto mb-4" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4">ADHD Medications in Australia</h1>
        <p className="max-w-3xl mx-auto text-lg">
          Comprehensive guide to ADHD medication options—how they work, benefits, side effects, 
          long-term safety, and off-label options. All medications should be used under medical supervision.
        </p>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-16">
        {/* Comparison Section */}
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
          Stimulant vs Non-Stimulant Medications
        </h2>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Stimulants Card */}
          <div className="bg-blue-50 rounded-2xl p-8 border-l-6  border-l-4 border-blue-500">
            <div className="flex items-center gap-4 mb-6">
              <Zap className="w-8 h-8 text-blue-500" />
              <h3 className="text-2xl font-bold text-blue-500">Stimulants</h3>
            </div>
            <p className="text-gray-700 mb-6">
              Fast-acting and first-line for most patients. They increase dopamine and noradrenaline, 
              improving focus and impulse control. About 70–80% of children respond well.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-blue-500">•</span>
                Act quickly but may require multiple daily doses
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-blue-500">•</span>
                Schedule 8 controlled drugs
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-blue-500">•</span>
                Examples: methylphenidate, dexamphetamine, lisdexamfetamine
              </li>
            </ul>
          </div>

          {/* Non-Stimulants Card */}
          <div className="bg-green-50 rounded-2xl p-8 border-l-6 border-l-4 border-green-500 ">
            <div className="flex items-center gap-4 mb-6">
              <Shield className="w-8 h-8 text-green-500" />
              <h3 className="text-2xl font-bold text-green-500">Non-Stimulants</h3>
            </div>
            <p className="text-gray-700 mb-6">
              Work differently, act more slowly, and offer 24-hour coverage. Used when stimulants 
              are unsuitable or as add-ons.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-green-500">•</span>
                Take weeks to work but offer smoother, lasting control
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-green-500">•</span>
                Schedule 4 medications
              </li>
              <li className="flex items-start gap-2 text-gray-700">
                <span className="text-green-500">•</span>
                Examples: atomoxetine, guanfacine
              </li>
            </ul>
          </div>
        </div>

        {/* Stimulant Medications */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Stimulant Medications
          </h2>
          
          <div className="grid gap-8">
            {stimulantMeds.map((med, index) => (
              <div key={index} className="bg-white rounded-2xl border-2 border-gray-200 p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{med.name}</h3>
                    {med.brand && <p className="text-gray-500 italic">{med.brand}</p>}
                  </div>
                </div>
                <p className="text-gray-700 mb-8">{med.description}</p>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {med.details.map((detail, idx) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-lg border-l-4 ${getLabelColor(detail.label)}`}
                    >
                      <div className="font-semibold mb-1">{detail.label}</div>
                      <div className="text-gray-600">{detail.value}</div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-cyan-50 rounded-lg p-4 border border-[#dcfce7]">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-800">Addiction risk:</span>
                      <span className="text-gray-700">{med.safety.risk}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-800">Dangers:</span>
                      <span className="text-gray-700">{med.safety.dangers}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Non-Stimulant Medications */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Non-Stimulant Medications
          </h2>
          
          <div className="grid gap-8">
            {nonStimulantMeds.map((med, index) => (
              <div key={index} className="bg-white rounded-2xl border-2 border-gray-200 p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-1">{med.name}</h3>
                    {med.brand && <p className="text-gray-500 italic">{med.brand}</p>}
                  </div>
                  <Pill className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-700 mb-8">{med.description}</p>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                  {med.details.map((detail, idx) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-lg border-l-4 ${getLabelColor(detail.label)}`}
                    >
                      <div className="font-semibold mb-1">{detail.label}</div>
                      <div className="text-gray-600">{detail.value}</div>
                    </div>
                  ))}
                </div>
                
                <div className="bg-cyan-50 rounded-lg p-4 border border-[#dcfce7]">
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-800">Addiction risk:</span>
                      <span className="text-gray-700">{med.safety.risk}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="font-semibold text-gray-800">Dangers:</span>
                      <span className="text-gray-700">{med.safety.dangers}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Off-Label Medications */}
        <section className="bg-gray-50 rounded-2xl p-8 mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">
            Off-Label Medications
          </h2>
          <p className="text-center text-gray-600 mb-8">
            Used when first-line medications fail or cause side effects.
          </p>
          
          <div className="grid md:grid-cols-2 gap-6">
            {offLabelMeds.map((med, index) => (
              <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
                <h4 className="text-xl font-bold text-gray-900 mb-2">{med.name}</h4>
                <p className="text-gray-600">{med.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Safety Reminders */}
        <section className="bg-red-50 border-2 border-red-200 rounded-2xl p-8 mb-16">
          <h3 className="text-2xl font-bold text-center text-red-800 mb-8">
            Safety Reminders
          </h3>
          <ul className="grid md:grid-cols-2 gap-4">
            {safetyReminders.map((reminder, index) => (
              <li key={index} className="flex items-start gap-2 text-red-800">
                <span className="text-xl">•</span>
                <span>{reminder}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl text-white text-center p-12">
          <h2 className="text-3xl font-bold mb-4">Need Expert Medication Guidance?</h2>
          <p className="text-lg mb-8">
            Our qualified psychiatrists provide comprehensive medication consultations as part 
            of your ADHD assessment and ongoing care.
          </p>
          <button
            onClick={() => navigate('/care-plan')}
            className="bg-[#22c55e] hover:bg-[#1ea34a] text-white px-8 py-3 rounded-lg text-lg font-semibold transition-colors"
          >
            Learn About Our Care Plan
          </button>
        </section>
      </main>
    </div>
  );
}

export default Medications; 