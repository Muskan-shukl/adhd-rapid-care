import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { assessmentAPI, patientAPI } from '../../services/api';

// Skeleton Loader for Assessment Form
const AssessmentSkeleton = () => (
  <div className="bg-white p-8 rounded-lg w-full mx-auto animate-pulse">
    <div className="mb-8">
      <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
    </div>
    <div className="mb-12 flex items-center gap-4">
      {[1,2,3,4,5].map((_, idx) => (
        <div key={idx} className="flex flex-col items-center">
          <div className="w-10 h-10 rounded-full bg-gray-200 mb-2"></div>
          <div className="h-3 w-16 bg-gray-200 rounded"></div>
        </div>
      ))}
    </div>
    <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-8">
      <div className="h-5 bg-gray-200 rounded w-1/4 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
    </div>
    <div className="mt-8 flex justify-between items-center">
      <div className="h-10 w-32 bg-gray-200 rounded"></div>
      <div className="h-10 w-40 bg-gray-200 rounded"></div>
    </div>
    <div className="mt-4 h-4 w-1/3 bg-gray-200 rounded"></div>
    <div className="mt-4 h-4 w-1/2 bg-gray-200 rounded"></div>
  </div>
);

const Assessment = () => {
  const navigate = useNavigate();
  const { assessmentId } = useParams();
  const location = useLocation();
  
  // Detect if this is doctor mode (accessed from /psy/patient/assessment/:assessmentId)
  const isDoctorMode = location.pathname.includes('/psy/patient/assessment/');
  
  const [currentStep, setCurrentStep] = useState(1);
  const [basicInfo, setBasicInfo] = useState({
    age: "",
    gender: "",
    language: "",
    timezone: "",
  });
  const [symptoms, setSymptoms] = useState({});
  const [impact, setImpact] = useState({
    workPerformance: 50,
    socialRelationships: 50,
    sleepActivities: 50,
    emotionalRegulation: "",
  });
  const [history, setHistory] = useState({
    diagnosedADHD: "",
    anxietyDepression: "",
    medications: "",
    medicationsDetails: "",
    allergies: "",
    allergiesDetails: "",
    selfHarm: "",
    substanceUse: "",
  });
  const [consent, setConsent] = useState({
    clinicalAssessment: false,
    dataReview: false,
    aiTools: false,
    terms: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [assessmentStatus, setAssessmentStatus] = useState(null);
  const [patientProfileId, setPatientProfileId] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);

  const handleBasicInfoChange = (e) => {
    if (isDoctorMode) return; // Read-only for doctors
    const { name, value } = e.target;
    setBasicInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handleSymptomsChange = (e) => {
    if (isDoctorMode) return; // Read-only for doctors
    const { name, value } = e.target;
    setSymptoms((prev) => ({ ...prev, [name]: value }));
  };

  const handleImpactChange = (e) => {
    if (isDoctorMode) return; // Read-only for doctors
    const { name, value } = e.target;
    setImpact((prev) => ({ ...prev, [name]: value }));
  };

  const handleHistoryChange = (e) => {
    if (isDoctorMode) return; // Read-only for doctors
    const { name, value } = e.target;
    setHistory((prev) => ({ ...prev, [name]: value }));
  };

  const handleConsentChange = (e) => {
    if (isDoctorMode) return; // Read-only for doctors
    const { name, checked } = e.target;
    setConsent((prev) => ({ ...prev, [name]: checked }));
  };

  const nextStep = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const steps = [ "Basic Info", "Symptoms", "Impact", "History", "Consent"];

  // Fetch assessment if assessmentId is present
  useEffect(() => {
    if (!assessmentId) return;
    setLoading(true);
    setError(null);
    assessmentAPI.getAssessmentById(assessmentId)
      .then(res => {
        const a = res.assessment;
        setAssessmentData(a);
        if (a.responses) {
          const bio = a.responses.basicInfo || {};
          setBasicInfo({
            age: bio.age || "",
            gender: bio.gender || "", // make sure this exists
            language: bio.language || "",
            timezone: bio.timezone || "",
          });
          setSymptoms(a.responses.symptoms || {});
          setImpact(a.responses.impact || {
            workPerformance: 50,
            socialRelationships: 50,
            sleepActivities: 50,
            emotionalRegulation: "",
          });
          setHistory(a.responses.History || {
            diagnosedADHD: "",
            anxietyDepression: "",
            medications: "",
            medicationsDetails: "",
            allergies: "",
            allergiesDetails: "",
            selfHarm: "",
            substanceUse: "",
          });
          setConsent(a.responses.consent || {
            clinicalAssessment: false,
            dataReview: false,
            aiTools: false,
            terms: false,
          });
        }
        setAssessmentStatus(a.status);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load assessment.');
        setLoading(false);
      });
  }, [assessmentId]);

  // Fetch patient profile only if not in doctor mode
  useEffect(() => {
    if (!isDoctorMode) {
      async function fetchProfile() {
        try {
          const profile = await patientAPI.getMyProfile();
          setPatientProfileId(profile._id);
        } catch (err) {
          setError('Could not load patient profile.');
        }
      }
      fetchProfile();
    }
  }, [isDoctorMode]);

  const submitAssessment = async () => {
    if (!allConsented) {
      console.log("Not all consents given");
      return;
    }
    if (!patientProfileId) {
      setError('Patient profile not loaded.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const assessmentData = {
        patientId: patientProfileId,
        responses: {
          basicInfo: {
            name: basicInfo.name,
            age: basicInfo.age,
            gender: basicInfo.gender,
            language: basicInfo.language,
            timezone: basicInfo.timezone
          },
          symptoms,
          impact,
          History: history,
          consent
        },
        submitted: true
      };
      const response = await assessmentAPI.createOrUpdateAssessment(assessmentData);
      navigate('/assessment-results');
    } catch (error) {
      setError('Failed to submit assessment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const markAsReviewed = async () => {
    if (!assessmentData) {
      setError('Assessment data not loaded.');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const currentDate = new Date().toISOString();
      const updateData = {
        patientId: assessmentData.patient,
        responses: assessmentData.responses,
        reviewedAt: currentDate,
        type: 'follow_up',
        submitted: true
      };
      
      const response = await assessmentAPI.createOrUpdateAssessment(updateData);
      console.log("Assessment marked as reviewed:", response);
      
      // Update local state
      setAssessmentStatus('reviewed');
      setAssessmentData(prev => ({ 
        ...prev, 
        status: 'reviewed', 
        reviewedAt: currentDate,
        type: 'follow_up'
      }));
      
      // Show success message or navigate
      alert('Assessment marked as reviewed successfully! Type changed to follow-up.');
      navigate('/psy/dashboard');
    } catch (error) {
      console.error("Error marking assessment as reviewed:", error);
      setError('Failed to mark assessment as reviewed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const allConsented = Object.values(consent).every(Boolean);

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <BasicInfoForm data={basicInfo} onChange={handleBasicInfoChange} isReadOnly={isDoctorMode} />
        );
      case 2:
        return <SymptomsStep data={symptoms} onChange={handleSymptomsChange} isReadOnly={isDoctorMode} />;
      case 3:
        return <ImpactStep data={impact} onChange={handleImpactChange} isReadOnly={isDoctorMode} />;
      case 4:
        return <HistoryStep data={history} onChange={handleHistoryChange} isReadOnly={isDoctorMode} />;
      case 5:
        return <ConsentStep data={consent} onChange={handleConsentChange} isReadOnly={isDoctorMode} />;
      default:
        return <div>Unknown Step</div>;
    }
  };

  if (loading) {
    return <AssessmentSkeleton />;
  }
  if (error) {
    return <div className="p-8 text-center text-red-500">{error}</div>;
  }
  if (assessmentStatus === 'reviewed' && !isDoctorMode) {
    return <div className="p-8 text-center text-green-600">This assessment has been reviewed and can no longer be edited.</div>;
  }

  return (
    <div className="bg-white p-8 rounded-lg w-full mx-auto">
      <div className="mb-8">
        <p className="flex items-center text-sm text-gray-600 bg-blue-50 p-4 rounded-lg border-l-4 border-blue-600">
          <svg
            className="w-5 h-5 mr-3 text-blue-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          {isDoctorMode 
            ? "Reviewing patient assessment. This is a read-only view."
            : "Please answer honestly and thoroughly. Your answers will be reviewed by a psychiatrist and assist in your ADHD diagnosis."
          }
        </p>
      </div>

      <div className="mb-12">
        <div className="flex items-center">
          {steps.map((step, index) => (
            <React.Fragment key={index}>
              <div className="relative w-20 flex-shrink-0">
                <div
                  className={`w-10 h-10 mx-auto rounded-full flex items-center justify-center text-lg transition-colors duration-300 ${
                    index + 1 === currentStep
                      ? "bg-blue-600 text-white"
                      : index + 1 < currentStep
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-500 border-2 border-gray-300"
                  }`}
                >
                  {index + 1 < currentStep ? (
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      ></path>
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <p
                  className={`absolute top-full w-full mt-2 text-sm text-center ${
                    index + 1 === currentStep
                      ? "text-blue-600 font-semibold"
                      : "text-gray-500"
                  }`}
                >
                  {step}
                </p>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 transition-colors duration-300 ${
                    index < currentStep - 1 ? "bg-blue-600" : "bg-gray-300"
                  }`}
                ></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
        {renderStepContent()}
      </div>

      <div className="mt-8 flex justify-between items-center">
        <button
          onClick={prevStep}
          disabled={currentStep === 1}
          className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M15 19l-7-7 7-7"
            ></path>
          </svg>
          Back
        </button>
        {currentStep < steps.length ? (
          <button
            onClick={nextStep}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 flex items-center"
          >
            Next
            <svg
              className="w-4 h-4 ml-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </button>
        ) : (
          <button
            onClick={isDoctorMode ? markAsReviewed : submitAssessment}
            disabled={isDoctorMode ? false : (!allConsented || loading)}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 flex items-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {isDoctorMode ? 'Marking as Reviewed...' : 'Submitting...'}
              </>
            ) : (
              isDoctorMode ? 'Mark as Reviewed' : 'Submit Assessment'
            )}
          </button>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      <div className="mt-4">
        <p className="text-sm text-blue-600 flex items-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 inline mr-2"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          {isDoctorMode ? 'Assessment review mode' : 'Progress automatically saved'}
        </p>
      </div>
    </div>
  );
};

const BasicInfoForm = ({ data, onChange, isReadOnly }) => {
  const ageRanges = ["18-24", "25-34", "35-44", "45-54", "55+"];
  const languages = ["English", "Spanish", "French", "German"];
  const timezones = [
    "UTC-12:00", "UTC-11:00", "UTC-10:00", "UTC-09:00", "UTC-08:00",
    "UTC-07:00", "UTC-06:00", "UTC-05:00", "UTC-04:00", "UTC-03:00",
    "UTC-02:00", "UTC-01:00", "UTC+00:00", "UTC+01:00", "UTC+02:00",
    "UTC+03:00", "UTC+04:00", "UTC+05:00", "UTC+06:00", "UTC+07:00",
    "UTC+08:00", "UTC+09:00", "UTC+10:00", "UTC+11:00", "UTC+12:00",
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">Basic Information</h2>
      <p className="text-gray-600 mt-2 mb-8">
        Please provide your basic information to help us understand your
        situation better.
      </p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Age *
          </label>
          <select
            name="age"
            value={data.age}
            onChange={onChange}
            className="w-full p-3 border border-gray-300 rounded-lg"
            disabled={isReadOnly}
          >
            <option value="">Select age</option>
            {ageRanges.map((age) => (
              <option key={age} value={age}>
                {age}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Gender at Birth *
          </label>
          <div className="flex items-center space-x-8">
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="Male"
                checked={data.gender === "Male"}
                onChange={onChange}
                className="form-radio h-4 w-4 text-blue-600"
                disabled={isReadOnly}
              />
              <span className="ml-2 text-gray-700">Male</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="Female"
                checked={data.gender === "Female"}
                onChange={onChange}
                className="form-radio h-4 w-4 text-blue-600"
                disabled={isReadOnly}
              />
              <span className="ml-2 text-gray-700">Female</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="gender"
                value="Prefer not to say"
                checked={data.gender === "Prefer not to say"}
                onChange={onChange}
                className="form-radio h-4 w-4 text-blue-600"
                disabled={isReadOnly}
              />
              <span className="ml-2 text-gray-700">Prefer not to say</span>
            </label>
          </div>
        </div>


        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Language Spoken *
          </label>
          <select
            name="language"
            value={data.language}
            onChange={onChange}
            className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
            disabled={isReadOnly}
          >
            <option value="">Select language</option>
            {languages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Your Timezone *
          </label>
          <div className="flex items-center space-x-2">
            <select
              name="timezone"
              value={data.timezone}
              onChange={onChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
              disabled={isReadOnly}
            >
              <option value="">Select timezone</option>
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
            <button className="px-4 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 whitespace-nowrap" disabled={isReadOnly}>
              Auto-detect
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SymptomsStep = ({ data, onChange, isReadOnly }) => {
  const inattentionQuestions = [
    "I have trouble sustaining attention in tasks or play activities",
    "I often lose things necessary for tasks or activities",
    "I frequently forget to complete tasks",
    "I have difficulty following through on instructions",
    "I often avoid tasks that require sustained mental effort",
    "I struggle to organize tasks and activities",
    "I become easily distracted by unrelated stimuli",
    "I often forget important appointments or deadlines",
  ];

  const hyperactivityQuestions = [
    "I often fidget or tap my hands/feet",
    "I have difficulty staying seated when expected to",
    "I often talk excessively",
    "I have trouble waiting my turn",
    "I often interrupt others",
    "I frequently engage in physical activities at inappropriate times",
    "I have difficulty playing or engaging in leisure activities quietly",
    "I often blurt out answers before questions are completed",
  ];

  const options = ["Never", "Rarely", "Sometimes", "Often", "Very Often"];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">Symptoms Assessment</h2>
      <p className="text-gray-600 mt-1 mb-8">
        Based on DSM-5 criteria, please indicate how frequently you experience
        the following symptoms.
      </p>

      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Inattention Symptoms
        </h3>
        <div className="space-y-2">
          {inattentionQuestions.map((question, index) => (
            <QuestionRow
              key={`inattention-${index}`}
              question={question}
              questionId={`inattention_${index}`}
              data={data}
              onChange={onChange}
              options={options}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Hyperactivity/Impulsivity Symptoms
        </h3>
        <div className="space-y-2">
          {hyperactivityQuestions.map((question, index) => (
            <QuestionRow
              key={`hyperactivity-${index}`}
              question={question}
              questionId={`hyperactivity_${index}`}
              data={data}
              onChange={onChange}
              options={options}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const QuestionRow = ({ question, questionId, data, onChange, options, isReadOnly }) => {
  return (
    <div className="flex justify-between items-center p-3 rounded-lg hover:bg-gray-50 -mx-3">
      <p className="text-sm text-gray-800 w-2/5 pr-4">{question}</p>
      <div className="flex items-center space-x-8">
        {options.map((option) => (
          <label
            key={option}
            className="flex items-center space-x-2 text-sm text-gray-600 cursor-pointer"
          >
            <input
              type="radio"
              name={questionId}
              value={option}
              checked={data[questionId] === option}
              onChange={onChange}
              className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={isReadOnly}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

const ImpactStep = ({ data, onChange, isReadOnly }) => {
  const emotionalRegulationOptions = [
    "Never", "Rarely", "Sometimes", "Often", "Very Often",
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">Daily Life Impact</h2>
      <p className="text-gray-600 mt-1 mb-8">
        Please tell us how ADHD symptoms affect different areas of your life.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ImpactSlider
          title="Work & Academic Performance"
          question="How much does it affect your performance?"
          name="workPerformance"
          value={data.workPerformance}
          onChange={onChange}
          isReadOnly={isReadOnly}
        />
        <ImpactSlider
          title="Social & Family Relationships"
          question="How much does it affect your relationships?"
          name="socialRelationships"
          value={data.socialRelationships}
          onChange={onChange}
          isReadOnly={isReadOnly}
        />
        <ImpactSlider
          title="Sleep & Daily Activities"
          question="How much does it affect your sleep and daily routine?"
          name="sleepActivities"
          value={data.sleepActivities}
          onChange={onChange}
          isReadOnly={isReadOnly}
        />

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h4 className="font-semibold text-gray-800">Emotional Regulation</h4>
          <p className="text-sm text-gray-600 mt-1">
            How often do you feel overwhelmed or frustrated?
          </p>
          <div className="mt-6">
            <select
              name="emotionalRegulation"
              value={data.emotionalRegulation}
              onChange={onChange}
              className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
              disabled={isReadOnly}
            >
              <option value="">Select frequency</option>
              {emotionalRegulationOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

const ImpactSlider = ({ title, question, name, value, onChange, isReadOnly }) => {
  const progress = (value / 100) * 100;
  const sliderStyle = {
    background: `linear-gradient(to right, #3b82f6 ${progress}%, #e5e7eb ${progress}%)`,
  };

  return (
    <>
      <style>{`
        .slider-thumb::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          background: #3b82f6;
          border-radius: 50%;
          cursor: pointer;
          margin-top: -4px;
        }
        .slider-thumb::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: #3b82f6;
          border-radius: 50%;
          cursor: pointer;
        }
      `}</style>
      <div className="bg-white p-6 rounded-lg border border-gray-200">
        <h4 className="font-semibold text-gray-800">{title}</h4>
        <p className="text-sm text-gray-600 mt-1">{question}</p>
        <div className="mt-8">
          <input
            type="range"
            min="0"
            max="100"
            name={name}
            value={value}
            onChange={onChange}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider-thumb"
            style={sliderStyle}
            disabled={isReadOnly}
          />
          <div className="flex justify-between text-sm text-gray-500 mt-2">
            <span>Not at all</span>
            <span>Severely</span>
          </div>
        </div>
      </div>
    </>
  );
};

const HistoryStep = ({ data, onChange, isReadOnly }) => {
  const questions = [
    {
      id: "diagnosedADHD",
      text: "Have you been previously diagnosed with ADHD?",
    },
    {
      id: "anxietyDepression",
      text: "Do you have a history of anxiety or depression?",
    },
    {
      id: "medications",
      text: "Do you take any prescription medications?",
      detailsId: "medicationsDetails",
    },
    {
      id: "allergies",
      text: "Any known allergies or reactions to meds?",
      detailsId: "allergiesDetails",
    },
    {
      id: "selfHarm",
      text: "Have you ever had thoughts of self-harm or suicide?",
      warning: true,
    },
    {
      id: "substanceUse",
      text: "Any substance use (alcohol, nicotine, cannabis)?",
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">
        Medical & Mental Health History
      </h2>
      <p className="text-gray-600 mt-1 mb-8">
        Your history helps us understand possible co-occuring conditions or risk
        factors.
      </p>
      <div className="space-y-6">
        {questions.map((q) => (
          <HistoryQuestionRow
            key={q.id}
            questionId={q.id}
            questionText={q.text}
            detailsId={q.detailsId}
            value={data[q.id]}
            detailsValue={q.detailsId ? data[q.detailsId] : ""}
            onChange={onChange}
            hasWarning={q.warning}
            isReadOnly={isReadOnly}
          />
        ))}
      </div>
    </div>
  );
};

const HistoryQuestionRow = ({
  questionId,
  questionText,
  detailsId,
  value,
  detailsValue,
  onChange,
  hasWarning,
  isReadOnly,
}) => {
  const showDetails = !!detailsId;
  
  return (
    <div className="p-5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="flex items-center">
        <p className="text-sm text-gray-800 mr-2">{questionText}</p>
        {hasWarning && (
          <svg
            className="w-5 h-5 text-red-500 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name={questionId}
              value="Yes"
              checked={value === "Yes"}
              onChange={onChange}
              className="form-radio h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              disabled={isReadOnly}
            />
            <span className="ml-2 text-sm text-gray-700">Yes</span>
          </label>
          <label className="flex items-center cursor-pointer">
            <input
              type="radio"
              name={questionId}
              value="No"
              checked={value === "No"}
              onChange={onChange}
              className="form-radio h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
              disabled={isReadOnly}
            />
            <span className="ml-2 text-sm text-gray-700">No</span>
          </label>
        </div>
        <div className="w-56">
          {showDetails && (
            <input
              type="text"
              name={detailsId}
              value={detailsValue}
              onChange={onChange}
              placeholder="Please specify"
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-blue-500 focus:border-blue-600 transition-all"
              disabled={isReadOnly}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const ConsentStep = ({ data, onChange, isReadOnly }) => {
  const consentItems = [
    {
      id: "clinicalAssessment",
      text: "I understand this is a clinical assessment, not a final diagnosis.",
    },
    {
      id: "dataReview",
      text: "My data will be securely reviewed by licensed professionals.",
    },
    {
      id: "aiTools",
      text: "I consent to the use of AI tools for initial analysis.",
    },
    { id: "terms", text: "I accept the terms and privacy policy" },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800">
        Consent & Acknowledgement
      </h2>
      <p className="text-gray-600 mt-1 mb-8">
        Before submitting, please review and accept the following terms.
      </p>
      <div className="space-y-4">
        {consentItems.map((item) => (
          <label
            key={item.id}
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              name={item.id}
              checked={data[item.id]}
              onChange={onChange}
              className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              disabled={isReadOnly}
            />
            <span className="ml-4 text-sm text-gray-800">{item.text}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Assessment;