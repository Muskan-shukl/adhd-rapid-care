import React,{useEffect,useState} from 'react';
import { Clock, FileText, Brain, Network, Search, Users, Check, ArrowRight } from 'lucide-react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';



function CourseModule() {
  const { id } = useParams();
  // Module data based on ID

  const getModuleData = (moduleId) => {
    const moduleData = {
      1: {
        title: "ADHD Fundamentals & Neurobiology",
        duration: "30 minutes",
        moduleNumber: "1 of 8"
      },
      2: {
        title: "Assessment & Diagnosis",
        duration: "25 minutes",
        moduleNumber: "2 of 8"
      },
      3: {
        title: "Treatment Strategies",
        duration: "35 minutes",
        moduleNumber: "3 of 8"
      },
      4: {
        title: "Patient Communication",
        duration: "20 minutes",
        moduleNumber: "4 of 8"
      },
      5: {
        title: "Ongoing Care Management",
        duration: "30 minutes",
        moduleNumber: "5 of 8"
      }
    };
    return moduleData[moduleId] || moduleData[1];
  };

  const [module,setModule] = useState({title:"",duration:""})


  useEffect(() => {
    const fetchCourse = async () => {
        try {
          const res = await axiosInstance.get(`/course/module/${id}`);
          setModule(res.data.data.module);
          console.log(res.data.data.module);
        } catch (error) {
          console.error("Error fetching course:", error);
        }
      };
      fetchCourse();
    }, []);
  


  const currentModule = getModuleData(1);
  const progressPercentage = Math.round((parseInt(id) / 8) * 100);

  return (
    <div className="bg-white min-h-screen">
      <div className=" mx-auto px-4 py-8">
        {/* Top Module Completion Section */}
     
        {/* Top Section - Header */}
        <div className="flex flex-col lg:flex-row gap-8 items-start mb-12 bg-blue-50 p-8 rounded-lg">
          {/* Left Side - Module Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-gray-900 ">
              Module : {module.title} 
            </h1>

            <div className="flex items-center gap-6 mb-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-5 h-5" />
                <span className="font-medium">{module.duration}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <FileText className="w-5 h-5" />
                <span className="font-medium">{currentModule.moduleNumber}</span>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full max-w-md mb-6">
              <div className="w-full bg-blue-100 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: 80 }}
                ></div>
              </div>
            </div>

          </div>
          
          {/* Right Side - Brain Image */}
         <div className="lg:w-96 lg:h-64 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
  <img
    src="/images/FRAME (38).png"
    alt="Brain & Neuron Models"
    className="w-full h-full object-cover"   // use object-contain if you don't want cropping
  />
</div>
        </div>

        {/* Learning Objectives Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-8">Learning Objectives</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Objective 1 */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg">
            <img src="/images/SVG (25).svg" alt="Brain" className="w-6 h-6" />

                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Understand ADHD as a neurodevelopmental disorder
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Learn about the biological foundations of ADHD
                  </p>
                </div>
              </div>
            </div>

            {/* Objective 2 */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                 <img src="/images/SVG (14).svg" alt="Brain" className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Identify core symptom domains
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Differentiate between inattention, hyperactivity, and impulsivity
                  </p>
                </div>
              </div>
            </div>

            {/* Objective 3 */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg">
              <img src="/images/h58.svg" alt="Brain" className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Distinguish from similar conditions
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Learn to differentiate ADHD from commonly confused conditions
                  </p>
                </div>
              </div>
            </div>

            {/* Objective 4 */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 p-3 rounded-lg">
                      <img src="/images/SVG (27).svg" alt="Brain" className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">
                    Recognize observable behaviors
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Understand how brain differences manifest in daily life
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Understanding ADHD Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-8">
            Understanding ADHD - Beyond the Stereotypes
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Global Prevalence */}
            <div className="bg-blue-50 rounded-lg shadow-md p-6 border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">Global Prevalence</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
               <img src="/images/h76.svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">5-7% of children globally</span>
                </li>
                <li className="flex items-center gap-3">
              <img src="/images/h76.svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">2.5-4% of adults globally</span>
                </li>
              </ul>
            </div>

            {/* Key Facts */}
            <div className="bg-blue-50 rounded-lg shadow-md p-6 border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4">Key Facts</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                  <img src="/images/h76.svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">Lifelong condition with shifting symptoms</span>
                </li>
                <li className="flex items-center gap-3">
            <img src="/images/h76.svg" alt="Brain" className="w-4 h-4" />
              <span className="text-gray-600">70-80% heritability</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* The Neurobiological Foundation Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-8">The Neurobiological Foundation</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 - Prefrontal Cortex */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-center mb-4">
               
                           <img src="/images/SVG (28).svg" alt="Brain" className="w-6 h-6" />
            
              </div>
              <h3 className="font-semibold text-gray-800 mb-2 text-left">Prefrontal Cortex</h3>
              <p className="text-gray-600 text-sm text-left">
                2-3 years delay in development affecting executive functioning
              </p>
            </div>

            {/* Card 2 - Basal Ganglia */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-center mb-4">
       
                     <img src="/images/SVG (25).svg" alt="Brain" className="w-6 h-6" />
              
              </div>
              <h3 className="font-semibold text-gray-800 mb-2 text-left">Basal Ganglia</h3>
              <p className="text-gray-600 text-sm text-left">
                Dysfunction impacting motor control and reward response
              </p>
            </div>

            {/* Card 3 - Neural Connectivity */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-center mb-4">
                
                  <img src="/images/SVG (29).svg" alt="Brain" className="w-6 h-6" />
             
              </div>
              <h3 className="font-semibold text-gray-800 mb-2 text-left">Neural Connectivity</h3>
              <p className="text-gray-600 text-sm text-left">
                Reduced attention-control coordination
              </p>
            </div>
          </div>
        </div>

        {/* Core Symptom Domains Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-8">Core Symptom Domains</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 - Inattention */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-left mb-4">
             
                   <img src="/images/SVG (30).svg" alt="Brain" className="w-6 h-6" />
        
              </div>
              <h3 className="font-semibold text-gray-800 mb-4 text-left">Inattention</h3>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Difficulty sustaining attention</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Frequent task switching</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Poor organization skills</span>
                </li>
              </ul>
            </div>

            {/* Card 2 - Hyperactivity */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-left mb-4">
                
                     <img src="/images/SVG (31).svg" alt="Brain" className="w-6 h-6" />
       
              </div>
              <h3 className="font-semibold text-gray-800 mb-4 text-left">Hyperactivity</h3>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Excessive movement</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Difficulty sitting still</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Restlessness</span>
                </li>
              </ul>
            </div>

            {/* Card 3 - Impulsivity */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
              <div className="text-left mb-4">
                
                     <img src="/images/SVG (26).svg" alt="Brain" className="w-6 h-6" />
             
              </div>
              <h3 className="font-semibold text-gray-800 mb-4 text-left">Impulsivity</h3>
              <ul className="space-y-2">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Hasty decisions</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Interrupting others</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-blue-500 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">Poor risk assessment</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Case Study Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-8">Case Study: Emma, Age 14</h2>
          
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Background Section */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Background</h3>
              <ul className="space-y-3">
                <li className="flex items-center gap-3">
                    <img src="/images/SVG (32).svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">Quiet and "spacey" in class</span>
                </li>
                <li className="flex items-center gap-3">
                   <img src="/images/SVG (32).svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">Struggles with organization and losing papers</span>
                </li>
                <li className="flex items-center gap-3">
                   <img src="/images/SVG (32).svg" alt="Brain" className="w-4 h-4" />
                  <span className="text-gray-600">Missed signs of inattentive ADHD</span>
                </li>
              </ul>
            </div>
            
            {/* Clinical Significance Box */}
            <div className="lg:w-80">
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h3 className="font-semibold text-gray-800 mb-3">Clinical Significance</h3>
                <p className="text-gray-700 text-sm leading-relaxed">
                  Early diagnosis is crucial for addressing gender-related diagnostic bias and implementing appropriate support strategies.
                </p>
              </div>
            </div>
          </div>
        </div>

        

        {/* Assessment Section */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Assessment</h2>
          <p className="text-gray-600 mb-6">Complete the following questions</p>
          
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
            {/* Question 1 */}
            <div className="mb-8">
              <h3 className="font-semibold text-gray-800 mb-4">
                1. Which of the following is NOT a core symptom of ADHD?
              </h3>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question1" 
                    value="A"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">A. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question1" 
                    value="B"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">B. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question1" 
                    value="C"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">C. Option text</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question1" 
                    value="D"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">D. Option text</span>
                </label>
              </div>
            </div>

            {/* Question 2 */}
            <div className="mb-8">
              <h3 className="font-semibold text-gray-800 mb-4">
                2. What percentage of adults globally are estimated to have ADHD?
              </h3>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question2" 
                    value="A"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">A. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question2" 
                    value="B"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">B. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question2" 
                    value="C"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">C. Option text</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question2" 
                    value="D"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">D. Option text</span>
                </label>
              </div>
            </div>

            {/* Question 3 */}
            <div className="mb-8">
              <h3 className="font-semibold text-gray-800 mb-4">
                3. Which brain region shows delayed development in ADHD?
              </h3>
              
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question3" 
                    value="A"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">A. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question3" 
                    value="B"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">B. Option text</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question3" 
                    value="C"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">C. Option text</span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input 
                    type="radio" 
                    name="question3" 
                    value="D"
                    className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <span className="text-gray-700">D. Option text</span>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="text-center pt-4">
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-8 py-3 rounded-lg transition-colors duration-200">
                Submit Quiz
              </button>
            </div>
          </div>
        </div>
           <div className="text-center mb-12 bg-gray-100 rounded-lg p-8 ">
          <h2 className="text-2xl font-semibold text-gray-900">Complete This Module</h2>
          <p className="text-gray-600 mb-6 mt-4">Mark this module as complete to unlock the next lesson</p>
          <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-8 py-3 rounded-lg transition-colors duration-200 mb-4">
            Mark as Complete
          </button>
          <div>
            <a href="#" className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-2">
              Next Module: Assessment & Diagnosis <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

      </div>

      
    </div>
  );
}

export default CourseModule;