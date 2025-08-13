import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../services/axiosInstance';
import AssessmentSubmittedPopup from '../components/SubmitAssementPopup';
import { useNavigate } from 'react-router-dom';


function CourseModuleAssement() {
  const { id } = useParams();
  // ✅ track questions and answers in state
  const [questions, setQuestions] = useState([{id:"",question:"",options:{a:"",b:"",c:"",d:""}}]);
  const [answers, setAnswers] = useState({});
  const [isOpen,setOpen] = useState(false)
  const [result, setResult] = useState({
    status: 'loading',
    comment: (
        <>
          We’re reviewing your assessment.
          <br />
          Please do not refresh or leave this page until the process is complete.
        </>
      )
  });

  const navigate = useNavigate();
  
  const redirectToCourse = () => {
      setTimeout(() => {
        navigate('/nurse/adhacourse');
      }, 3000);
  };

  useEffect(() => {
    const fetchQuestion = async () => {
      try {
        const res = await axiosInstance.get(`/course/module/questions/${id}`);
        setQuestions(res?.data?.data?.Questions)
      } catch (error) {
        console.error('Error fetching course:', error);
      }
    };

    fetchQuestion();

    // Put your current 3 questions into state so they're stored
    setQuestions([{
        id: '',
        question: "",
        options: []
      }

    ]);
  }, [id]);


  const submitAssement = async (answers) => {
    try {
      const res = await axiosInstance.post(`/course/module/assement/${id}`, { answers });
      setResult(res.data.data)
      redirectToCourse()
    } catch (error) {
      console.error("Error fetching course:", error);
    }
  };
    
// /nurse/adhacourse
  const handleSubmit = async(e) => {
    e.preventDefault();
    if (questions.length !== Object.keys(answers).length) {
        window.alert("Please attempt all the questions");
        return;
      }
    setOpen(true);
    await submitAssement(answers)
  };

  


  return (
  <div className="bg-white min-h-screen">
    
    <AssessmentSubmittedPopup
      isOpen={isOpen}
      onClose={() => setOpen(false)}
      result={result}
    />

    <div className="mx-auto px-4 py-8">
      <div className="mb-12">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Assessment</h2>
        <p className="text-gray-600 mb-6">Complete the following questions</p>

        <form
          className="bg-white rounded-lg shadow-md p-6 border border-gray-100"
        >
        {questions.map((q, idx) => {
          const qKey = q?._id;     
          const entries = Object.entries(q?.options ?? {}); 

          return (
            <div className="mb-8" key={qKey}>
              <h3 className="font-semibold text-gray-800 mb-4">
                {idx + 1}. {q.question}
              </h3>

              <div className="space-y-3">
              {entries.map(([optKey, label]) => (
                  <label key={`${qKey}-${optKey}`} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name={`q-${qKey}`}
                      value={optKey}
                      checked={answers[qKey] === optKey} 
                      onChange={() =>
                        setAnswers(prev => ({ ...prev, [qKey]: optKey }))
                      }
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">
                      {String(optKey).toUpperCase()}. {label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
        <div className="text-center pt-4">
          
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-8 py-3 rounded-lg transition-colors duration-200"
            onClick={handleSubmit}
          >
            Submit Quiz
          </button>

        </div>
        </form>
      </div>



      {/* Hidden completion card (unchanged) */}
      <div className="hidden text-center mb-12 bg-gray-100 rounded-lg p-8">
        <h2 className="text-2xl font-semibold text-gray-900">Complete This Module</h2>
        <p className="text-gray-600 mb-6 mt-4">
          Mark this module as complete to unlock the next lesson
        </p>
        <button className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-8 py-3 rounded-lg transition-colors duration-200 mb-4">
          Mark as Complete
        </button>
        <div>
          <a
            href="#"
            className="text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-2"
          >
            Next Module: Assessment &amp; Diagnosis <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>


    </div>
  );
}

export default CourseModuleAssement;
