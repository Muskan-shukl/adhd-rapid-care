import React from "react";
import { useNavigate } from "react-router-dom";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Button from "@mui/material/Button";
import DownloadIcon from "@mui/icons-material/Download";
import ShareIcon from "@mui/icons-material/Share";
import PrintIcon from "@mui/icons-material/Print";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";

const AssessmentResults = () => {
  const navigate = useNavigate();
  // Dummy data for now
  const score = 62;

  return (
    <div className="bg-white rounded-lg w-full mx-auto">
      {/* Assessment Complete Banner */}
     <div className="bg-blue-50 flex items-center p-5 rounded-lg mb-6 w-full">
  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 mr-4">
    <svg
      className="w-5 h-5 text-white"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5 13l4 4L19 7"
      />
    </svg>
  </span>
  <div>
    <div className="text-base font-semibold text-gray-900">
      Assessment Complete
    </div>
    <div className="text-sm text-gray-700 mt-0.5">
      Here are your personalized results based on your responses.
    </div>
  </div>
</div>


      {/* Score and Radar Chart */}
      <div className="bg-white rounded-xl shadow-md p-5 flex w-full mb-8">
        <div className="flex flex-col items-start w-1/2 pr-8">
          <span className="inline-block bg-yellow-100 text-yellow-800 text-xs font-semibold px-3 py-1 rounded-full mb-2">
            Moderate Risk Level
          </span>
          <div className="flex items-end mb-1">
            <span className="text-5xl font-bold text-gray-900 leading-none">
              {score}
            </span>
            <span className="text-xl font-normal text-gray-400 ml-1 mb-1">
              /100
            </span>
          </div>
          <div className="text-gray-500 mt-1 w-full text-sm">
            Your answers indicate moderate ADHD-related symptoms. This score
            suggests that you may benefit from professional evaluation and
            support.
          </div>
        </div>
        <div className="flex items-center justify-center w-1/2">
          <img
            src="/images/executive_function.png"
            alt="Radar Chart"
            className="rounded"
            style={{ minWidth: 160, minHeight: 160 }}
          />
        </div>
      </div>

      {/* Accordion Sections */}
      <div className="mb-4">
        {[
          {
            title: "Basic Information",
            subtitle:
              "Personal details and background information provided during the assessment.",
          },
          {
            title: "Symptom Assessment",
            subtitle:
              "Detailed breakdown of symptoms and their severity levels.",
          },
          {
            title: "Impact Analysis",
            subtitle: "How ADHD symptoms affect daily life and functioning.",
          },
          {
            title: "History & Background",
            subtitle: "Previous experiences and relevant medical history.",
          },
        ].map((section, idx) => (
          <Accordion
            key={section.title}
            elevation={2}
            sx={{
              backgroundColor: "#fff",
              borderRadius: 3,
              mb: idx !== 3 ? 2.5 : 0,
              boxShadow: "0 2px 8px rgba(60, 72, 88, 0.07)",
              border: "none",
              "&:before": { display: "none" },
              transition: "box-shadow 0.2s",
              "&:hover": {
                boxShadow: "0 4px 16px rgba(60, 72, 88, 0.12)",
              },
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography fontWeight={600} fontSize={16}>
                {section.title}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography color="text.secondary" fontSize={14}>
                {section.subtitle}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </div>

      {/* Action Buttons */}
    <div className="flex gap-3 mb-6">
  <Button
    variant="outlined"
    startIcon={<DownloadIcon />}
    sx={{ 
      borderRadius: 2, 
      minWidth: 200, 
      fontWeight: 500,
      color: '#1976d2',
      borderColor: '#1976d2',
      '&:hover': {
        borderColor: '#1565c0',
        backgroundColor: 'rgba(25, 118, 210, 0.04)'
      }
    }}
  >
    Download PDF Report
  </Button>
  <Button
    variant="outlined"
    startIcon={<ShareIcon />}
    sx={{ 
      borderRadius: 2, 
      minWidth: 200, 
      fontWeight: 500,
      color: '#1976d2',
      borderColor: '#1976d2',
      '&:hover': {
        borderColor: '#1565c0',
        backgroundColor: 'rgba(25, 118, 210, 0.04)'
      }
    }}
  >
    Share with Doctor
  </Button>
  <Button
    variant="outlined"
    startIcon={<PrintIcon />}
    sx={{ 
      borderRadius: 2, 
      minWidth: 200, 
      fontWeight: 500,
      color: '#1976d2',
      borderColor: '#1976d2',
      '&:hover': {
        borderColor: '#1565c0',
        backgroundColor: 'rgba(25, 118, 210, 0.04)'
      }
    }}
  >
    Print Results
  </Button>
</div>

      {/* What Happens Next */}
      <div className="bg-white rounded-lg shadow p-5 mb-4 w-full">
        <div className="font-semibold text-lg mb-1 text-gray-900 ">
          What Happens Next?
        </div>
        <div className="text-gray-600 text-sm mb-4">
          A psychiatrist will review your results. If you haven't booked a
          consultation yet, you can do so below.
        </div>
   <Button
  variant="contained"
  startIcon={<EventAvailableIcon />}
  onClick={() => navigate('/doctors')}
  sx={{
    borderRadius: 1,
    textTransform: "none",
    fontWeight: 500,
    mb: 1,
    backgroundColor: '#3b82f6', // Tailwind bg-blue-500
    '&:hover': {
      backgroundColor: '#2563eb' // Tailwind hover:bg-blue-600
    }
  }}
>
  Book Consultation
</Button>

        <div>
          <a
            href="/dashboard"
            className="text-blue-600 text-sm mt-2 inline-block hover:underline"
            style={{ textDecoration: "none" }}
          >
            Return to Dashboard
          </a>
        </div>
      </div>

      {/* Disclaimer */}
   <div className="bg-blue-50 flex items-center p-3 rounded text-xs text-blue-700 mt-4">
  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500 mr-3 text-lg">
    <span role="img" aria-label="brain">
      🧠
    </span>
  </span>
  <span>
    This is not a diagnosis. Your responses will be reviewed by a licensed
    mental health professional. You're not alone — we're here to support you.
  </span>
</div>

    </div>
  );
};

export default AssessmentResults;
