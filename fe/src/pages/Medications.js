import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Pill, Shield, Zap, ArrowLeft, Clock, AlertTriangle, Activity, Circle, Stethoscope, Heart } from 'lucide-react';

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
      <section className=" text-white text-center py-16 px-4" style={{
        '--tw-gradient-from': '#155dfc',
        '--tw-gradient-to': '#009689',
        '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
        backgroundImage: 'linear-gradient(to right, var(--tw-gradient-stops))'
      }}>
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
          <div className="bg-blue-50 rounded-2xl p-8 border-l-6  border-l-4 border-blue-700">
            <div className="flex items-center gap-4 mb-6">
              <Zap className="w-8 h-8 text-blue-500" />
              <h3 className="text-2xl font-bold text-blue-700">Stimulants</h3>
            </div>
            <p className="text-blue-700 mb-6">
              Fast-acting and first-line for most patients. They increase dopamine and noradrenaline,
              improving focus and impulse control. About 70–80% of children respond well.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-blue-700">
                <span className="text-blue-500">•</span>
                Act quickly but may require multiple daily doses
              </li>
              <li className="flex items-start gap-2 text-blue-700">
                <span className="text-blue-500">•</span>
                Schedule 8 controlled drugs
              </li>
              <li className="flex items-start gap-2 text-blue-700">
                <span className="text-blue-500">•</span>
                Examples: methylphenidate, dexamphetamine, lisdexamfetamine
              </li>
            </ul>
          </div>

          {/* Non-Stimulants Card */}
          <div className="bg-green-50 rounded-2xl p-8 border-l-6 border-l-4 border-green-700 ">
            <div className="flex items-center gap-4 mb-6">
              <Shield className="w-8 h-8 text-green-500" />
              <h3 className="text-2xl font-bold text-green-700">Non-Stimulants</h3>
            </div>
            <p className="text-green-700 mb-6">
              Work differently, act more slowly, and offer 24-hour coverage. Used when stimulants
              are unsuitable or as add-ons.
            </p>
            <ul className="space-y-3">
              <li className="flex items-start gap-2 text-green-700">
                <span className="text-green-500">•</span>
                Take weeks to work but offer smoother, lasting control
              </li>
              <li className="flex items-start gap-2 text-green-700">
                <span className="text-green-500">•</span>
                Schedule 4 medications
              </li>
              <li className="flex items-start gap-2 text-green-700">
                <span className="text-green-500">•</span>
                Examples: atomoxetine, guanfacine
              </li>
            </ul>
          </div>
        </div>
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-12">Stimulant Medications</h1>

        {/* Methylphenidate Section */}
        <div className="bg-blue-50 rounded-xl p-8 mb-8">
          <div className="flex items-start gap-3 mb-2">
            <Brain className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-lg font-semibold text-blue-700">Methylphenidate</h2>
              <p className="text-blue-600 text-sm">(Ritalin®, Concerta®)</p>
            </div>
          </div>

          <p className="text-blue-600 mb-4 ml-9">
            Improves focus and reduces hyperactivity by boosting dopamine/noradrenaline. Available in short- and long-acting forms.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-4 ml-9">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Duration</div>
                <div className="text-blue-600 text-sm">3-4 hrs (immediate), 6-12 hrs (extended)</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Side Effects</div>
                <div className="text-blue-600 text-sm">Appetite loss, insomnia, headaches, irritability</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Effectiveness</div>
                <div className="text-blue-600 text-sm">High. Often first-line treatment</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Long-term Safety</div>
                <div className="text-blue-600 text-sm">Safe when monitored; may slightly slow growth</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-100 p-3 rounded ml-9">
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Addiction risk:</span> Low when used correctly
            </div>
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Dangers:</span> Avoid if heart issues; overdose or misuse is serious
            </div>
          </div>
        </div>

        {/* Dexamphetamine Section */}
        <div className="bg-blue-50 rounded-xl p-8 mb-8">
          <div className="flex items-start gap-3 mb-2">
            <Activity className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-blue-700">Dexamphetamine</h2>
          </div>

          <p className="text-blue-600 mb-4 ml-9">
            Also boosts dopamine and noradrenaline, similar to methylphenidate but with a slightly different mechanism.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-4 ml-9">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Duration</div>
                <div className="text-blue-600 text-sm">4-6 hrs (immediate release only)</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Side Effects</div>
                <div className="text-blue-600 text-sm">Similar to methylphenidate</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Effectiveness</div>
                <div className="text-blue-600 text-sm">High. Some respond better to this than methylphenidate</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Long-term Safety</div>
                <div className="text-blue-600 text-sm">Safe under supervision. Tolerance possible</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-100 p-3 rounded ml-9">
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Addiction risk:</span> Low when used as prescribed
            </div>
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Dangers:</span> Same cautions as other stimulants
            </div>
          </div>
        </div>

        {/* Lisdexamfetamine Section */}
        <div className="bg-blue-50 rounded-xl p-8">
          <div className="flex items-start gap-3 mb-2">
            <Zap className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-lg font-semibold text-blue-700">Lisdexamfetamine</h2>
              <p className="text-blue-600 text-sm">(Vyvanse®)</p>
            </div>
          </div>

          <p className="text-blue-600 mb-4 ml-9">
            A long-acting prodrug of dexamphetamine. Taken once daily, offering smoother effect.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-4 ml-9">
            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Duration</div>
                <div className="text-blue-600 text-sm">12-14 hrs</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Side Effects</div>
                <div className="text-blue-600 text-sm">Similar to other stimulants, often fewer peaks/troughs</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Effectiveness</div>
                <div className="text-blue-600 text-sm">Very high; preferred for full-day coverage</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Long-term Safety</div>
                <div className="text-blue-600 text-sm">Safe with ongoing monitoring</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-100 p-3 rounded ml-9">
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Addiction risk:</span> Low due to slow release
            </div>
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Dangers:</span> Misuse can be dangerous; monitor cardiovascular and psychiatric symptoms
            </div>
          </div>
        </div>

        {/* Non-Stimulant Medications */}
        <h2 className="text-2xl font-bold text-center text-gray-900 my-8">Non-Stimulant Medications</h2>

        {/* Atomoxetine Section */}
        <div className="bg-blue-50 rounded-xl p-8 mb-8">
          <div className="flex items-start gap-3 mb-2">
            <Shield className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-lg font-semibold text-blue-700">Atomoxetine</h2>
              <p className="text-blue-600 text-sm">(Strattera®)</p>
            </div>
          </div>

          <p className="text-blue-600 mb-6 ml-9">
            A norepinephrine reuptake inhibitor. Often used when stimulants are not tolerated.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-12 mb-6 ml-9">
            <div className="flex items-start gap-2">
              <Stethoscope className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Use</div>
                <div className="text-blue-600 text-sm">ADHD with anxiety/tics or preference for non-controlled meds</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Side Effects</div>
                <div className="text-blue-600 text-sm">Drowsiness, nausea, mood swings</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Duration</div>
                <div className="text-blue-600 text-sm">24 hrs per dose after buildup</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 text-sm font-semibold">Long-term Safety</div>
                <div className="text-blue-600 text-sm">Generally safe. Rare liver or mood issues—monitor</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 text-sm font-semibold">Effectiveness</div>
                <div className="text-blue-600 text-sm">Moderate to high. Works over weeks</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-100 p-3 rounded ml-9">
            <div className="text-blue-600 text-sm mb-1">
              <span className="font-medium">Addiction risk:</span> None
            </div>
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Dangers:</span> Monitor for liver issues and suicidal thoughts in youth
            </div>
          </div>
        </div>

        {/* Guanfacine Section */}
        <div className="bg-blue-50 rounded-xl p-8">
          <div className="flex items-start gap-3 mb-2">
            <Heart className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-lg font-semibold text-blue-700">Guanfacine</h2>
              <p className="text-blue-600 text-sm">(Intuniv®)</p>
            </div>
          </div>

          <p className="text-blue-600 mb-6 ml-9">
            A selective alpha-2A agonist originally used for blood pressure.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-12 mb-6 ml-9">
            <div className="flex items-start gap-2">
              <Stethoscope className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Use</div>
                <div className="text-blue-600 text-sm">For hyperactivity, aggression, or sleep issues; often in children</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Side Effects</div>
                <div className="text-blue-600 text-sm">Drowsiness, low blood pressure, dizziness</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Clock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Duration</div>
                <div className="text-blue-600 text-sm">24 hrs</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
               <Shield className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Long-term Safety</div>
                <div className="text-blue-600 text-sm">Safe with monitoring. Don't stop suddenly—tapering needed</div>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Activity className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-blue-600 font-semibold text-sm">Effectiveness</div>
                <div className="text-blue-600 text-sm">Moderate. Good for impulsivity, irritability</div>
              </div>
            </div>
          </div>

          <div className="bg-blue-100 p-3 rounded ml-9">
            <div className="text-blue-600 text-sm mb-1">
              <span className="font-medium">Addiction risk:</span> None
            </div>
            <div className="text-blue-600 text-sm">
              <span className="font-medium">Dangers:</span> Risk of rebound hypertension if stopped abruptly. Avoid combining with sedatives
            </div>
          </div>
        </div>

        {/* Off-Label Medications Section */}
        <div className="mt-12 bg-white shadow-lg p-8 rounded-xl">
          <div className="flex items-center gap-2 mb-4">
            <Pill className="w-6 h-6 text-orange-500" />
            <h2 className="text-xl font-semibold text-gray-900">Off-Label Medications</h2>
          </div>
          <p className="text-gray-600 mb-6">Used when first-line medications fail or cause side effects.</p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Clonidine */}
            <div className="bg-orange-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-orange-600 mb-2">Clonidine</h3>
              <p className="text-orange-600">Similar to guanfacine. Useful for sleep/tics but sedating. Requires cautious dosing.</p>
            </div>

            {/* Modafinil */}
            <div className="bg-green-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-600 mb-2">Modafinil</h3>
              <p className="text-green-600">Wakefulness drug. May help attention in adults. Not approved for ADHD; avoid in children.</p>
            </div>

            {/* Antidepressants */}
            <div className="bg-purple-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-purple-600 mb-2">Antidepressants</h3>
              <p className="text-purple-600">e.g. bupropion, TCAs: Occasionally used in adults with ADHD and comorbid depression. Lower effectiveness; more side effects.</p>
            </div>

            {/* Others */}
            <div className=" rounded-lg p-4">
              <h3 className="text-lg font-semibold  mb-2">Others</h3>
              <p className="text-gray-700">Risperidone (for aggression), melatonin (sleep), and omega-3 (mild benefit) are sometimes used adjunctively.</p>
            </div>
          </div>
        </div>

        {/* Safety Reminders Section */}
        <div className="mt-12 relative ">
          {/* Red vertical line */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-600 rounded-lg"></div>
          
          <div className="bg-red-50 p-8 rounded-lg">
            <div className="flex items-center gap-2 mb-6">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <h2 className="text-xl font-bold text-red-600">Safety Reminders</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
              {/* Left Column */}
              <div className="space-y-4">
                <div className="flex items-start gap-2">
                  <span className="text-red-600 text-lg">•</span>
                  <span className="text-red-600">Never take ADHD meds not prescribed to you</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-600 text-lg">•</span>
                  <span className="text-red-600">Follow dosing strictly; don't mix or increase without approval</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-600 text-lg">•</span>
                  <span className="text-red-600">Securely store medications to prevent misuse or accidents</span>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <div className="flex items-start gap-2">
                  <span className="text-red-600 text-lg">•</span>
                  <span className="text-red-600">Regular follow-ups are essential for dose checks and side effect monitoring</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-red-600 text-lg">•</span>
                  <span className="text-red-600">Medication is most effective when combined with behavioral strategies and support</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Expert Guidance CTA */}
        <div className="mt-12 rounded-2xl overflow-hidden" >
          <div className=" text-white py-12 px-8 text-center" style={{
            '--tw-gradient-from': '#155dfc',
            '--tw-gradient-to': '#009689',
            '--tw-gradient-stops': 'var(--tw-gradient-from), var(--tw-gradient-to)',
            backgroundImage: 'linear-gradient(to right, var(--tw-gradient-stops))'
          }}>
            <h2 className="text-3xl font-bold mb-4">Need Expert Medication Guidance?</h2>
            <p className="text-lg mb-8">
              Our qualified psychiatrists provide comprehensive medication consultations as part of your ADHD assessment and ongoing care.
            </p>
            <div className="flex justify-center gap-4">
              <button 
                className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                onClick={() => navigate('/assessment')}
              >
                Start Your Assessment
              </button>
              <button 
                className="bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                onClick={() => navigate('/costs')}
              >
                View Costs & Rebates
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Medications; 