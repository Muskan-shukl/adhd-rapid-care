import React,{useState,useEffect} from 'react';
import { Download, Clock, CheckCircle, MoveUpLeft, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../services/axiosInstance';
import DownloadNurseCertifcate from './DownloadNurseCertficate';


const CourseOverviewLoader = () => (
  <div className="bg-white min-h-screen animate-pulse">
    <div className="mx-auto px-4 py-8">
      {/* TODO: Header section */}
      <div className="mb-8">
        <div className="h-7 w-2/3 bg-gray-200 rounded" />
        <div className="mt-3 h-4 w-5/6 bg-gray-200 rounded" />
      </div>

      {/* TODO: Progress row: left card + right circular progress */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start justify-between mt-6">
        {/* Left: Progress card */}
        <div className="bg-white rounded-lg shadow-md p-4 lg:p-6 border border-gray-100 flex-1 w-full">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
              <div className="h-6 w-24 bg-gray-200 rounded-full" />
              <div className="h-4 w-48 bg-gray-200 rounded" />
            </div>
            <div className="w-full">
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div className="bg-gray-300 h-3 rounded-full w-1/3" />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Circular progress */}
        <div className="text-center lg:ml-auto w-full lg:w-auto">
          <div className="relative inline-block">
            <div className="w-24 h-24 lg:w-28 lg:h-28 rounded-full bg-gray-200" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-6 w-12 bg-gray-200 rounded" />
            </div>
          </div>
          <div className="mt-2 h-4 w-56 bg-gray-200 rounded mx-auto" />
        </div>
      </div>

      {/* TODO: Modules grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
          >
            {/* Card header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 bg-gray-200 rounded" />
                <div className="h-4 w-4 bg-gray-200 rounded-full" />
              </div>
              <div className="h-5 w-5 bg-gray-200 rounded" />
            </div>

            {/* Title */}
            <div className="h-5 w-4/5 bg-gray-200 rounded mb-3" />

            {/* Meta row */}
            <div className="flex items-center gap-2 text-sm mb-3">
              <div className="w-4 h-4 bg-gray-300 rounded" />
              <div className="h-4 w-24 bg-gray-200 rounded" />
            </div>

            {/* Description lines */}
            <div className="space-y-2 mb-4">
              <div className="h-4 w-11/12 bg-gray-200 rounded" />
              <div className="h-4 w-10/12 bg-gray-200 rounded" />
              <div className="h-4 w-8/12 bg-gray-200 rounded" />
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-gray-300 rounded-full" />
                <div className="h-4 w-20 bg-gray-200 rounded" />
              </div>
              <div className="flex gap-3">
                <div className="h-9 w-28 bg-gray-300 rounded-lg" />
                <div className="h-9 w-24 bg-gray-300 rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* TODO: Certificate section placeholder */}
      <div className="text-center mt-12 py-8 bg-gray-50 rounded-lg">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 rounded-full mb-6" />
        <div className="h-6 w-3/4 bg-gray-200 rounded mx-auto mb-3" />
        <div className="h-4 w-2/3 bg-gray-200 rounded mx-auto" />
        <div className="h-10 w-44 bg-gray-300 rounded-lg mx-auto mt-4" />
      </div>
    </div>
  </div>
);


function ADHACourse() {
  const [modules, setModules] = useState([])
  const [courseinfo, setCourseinfo] = useState({title:"", overview:"", description:""})
  const [isloading, setIsloading] = useState(true)


  

  const navigate = useNavigate();

  useEffect(() => {
  const fetchCourse = async () => {
    try {
      const res = await axiosInstance.get('/course/689de0d3fc0a29cead566167');
      const {coursemodules,courseinfo} = res.data.data
      setCourseinfo(courseinfo)
      setModules(coursemodules);
      setIsloading(false)
    } catch (error) {
      console.error("Error fetching course:", error);
    }
    };
    fetchCourse();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'complete':
        return 'bg-green-500';
      case 'live':
        return 'bg-blue-500';
      case 'locked':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'completed') {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    if (status === 'live') {
      return<Radio className="w-4 h-4 text-red-600 animate-pulse" />
    }
    return null;
  };

  const handleModuleClick = (moduleId) => {
    navigate(`/nurse/adhdcourse/${moduleId}`);
  };

  const handleStartQuiz = (moduleId) => {
    navigate(`/nurse/assement/${moduleId}`);
  };

  const completedModules = modules.filter(module => module.status === 'completed').length;
  const totalModules = modules.length;
  const progressPercentage = Math.round((completedModules / totalModules) * 100);

  return isloading ? (<CourseOverviewLoader/>): 
  (
    <div className="bg-white">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">
            {/* ADHD Training Course for Nurses */}
            {courseinfo.title}
          </h1>
          <p className="text-gray-600 mt-2">
            {courseinfo.description}
            {/* A guided learning program to support ADHD patient care with evidence-based nursing practices. */}
          </p>
        
          {/* Progress Section with Card and Circular Progress */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start justify-between mt-6">
            {/* Progress Chip Design */}
            <div className="bg-white rounded-lg shadow-md p-4 lg:p-6 border border-gray-100 flex-1 w-full">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 self-start">
                    {completedModules === totalModules ? "Completed" :"In Progress"}
                  </span>
                  <span className="text-gray-700 font-medium text-sm sm:text-base">
                    {completedModules} of {totalModules} modules completed
                  </span>
                </div>
                <div className="w-full ">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    ></div>
                  </div>
                </div>
                {/* <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 lg:px-6 rounded-lg transition-colors duration-200 self-start text-sm lg:text-base">
                  Continue Course
                </button> */}
              </div>
            </div>
            
            {/* Circular Progress Indicator - Right End */}
            <div className="text-center lg:ml-auto w-full lg:w-auto">
              <div className="relative inline-block">
                <svg className="w-20 h-20 lg:w-24 lg:h-24 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-gray-200"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-blue-500"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - progressPercentage / 100)}`}
                    strokeLinecap="round"
                    style={{
                      transformOrigin: 'center',
                      transform: 'rotate(-90deg)'
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xl lg:text-2xl font-bold text-blue-500">{progressPercentage}%</span>
                </div>
              </div>
              <p className="text-gray-700 text-base lg:text-lg font-medium">
                {completedModules} of {totalModules} modules completed
              </p>
            </div>
          </div>
        </div>

        {/* Course Modules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {modules.map((module,i) => (
            <div 
              key={module.id} 
              className="bg-white rounded-lg shadow-md p-6 border border-gray-100  hover:shadow-lg transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 font-medium">
                    Module {i+1}
                  </span>
                  {getStatusIcon(module.status)}
                </div>
                {/* <Download className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" /> */}
              </div>

              <h3 className="text-lg font-semibold text-gray-700 mb-3">
                {module.title}
              </h3>
              
              <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
                <Clock className="w-4 h-4" />
                <span>{module.duration}</span>
              </div>
              
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                {module.description || "Default Description"}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${getStatusColor(module.status)}`}></div>
                  <span className="text-sm text-gray-600 capitalize">
                    {module.status}
                  </span>
                </div>

                <div className='flex flex-row gap-3'>
                  {module.status == "live" ?
                    <button
                      className={`px-4 py-2 rounded-lg text-white font-medium transition-colors duration-200 ${getStatusColor("live")}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartQuiz(module._id);
                      }}
                    >
                      Start Quiz
                    </button>:""
                  }
                  <button
                    // disabled={ module.status !== "live"}
                    className={`px-4 py-2 disabled rounded-lg text-white font-medium transition-colors duration-200 ${getStatusColor(module.status)}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleModuleClick(module._id);
                    }}
                  >
                    {module.status === 'live'?"Explore":module.status}
                  </button>


                </div>
              </div>
              
    
            </div>

          ))}
        </div>

        {/* Certificate Section */}
      {completedModules === totalModules && (
      <div className="text-center mt-12 py-8 bg-gray-50">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-200 rounded-full mb-6">
          <img src="/images/SVG (24).svg" alt="ADHD Certification" className="w-8 h-8" />
        </div>
        
        <h1 className="text-2xl font-semibold text-gray-900">
          Congratulations! You’ve Earned Your Certificate
        </h1>
        
        <p className="text-gray-600 mt-2 max-w-md mx-auto text-sm">
          You have successfully completed all modules of the ADHD Care Certification program.
        </p>



                    <DownloadNurseCertifcate
                    data={{
                      name: "Rakesh",
                      role: "Nurse Not Available",
                      id: "NUR-0001",
                      issuedOn: "2025-08-16",
                      org: "ADHDRapidCare",
                    }}
                    filename="Rakesh_Nurse_Card.pdf"
                  />
      </div>
        )}

    </div>
  );

}

export default ADHACourse;
