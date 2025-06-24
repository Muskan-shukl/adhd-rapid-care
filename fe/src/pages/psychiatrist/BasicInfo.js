import React from "react";
import { Button } from "@mui/material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import NoteAddIcon from "@mui/icons-material/NoteAdd";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";
import CloseIcon from "@mui/icons-material/Close";

const BasicInfo = () => {
  const patient = {
    id: "#12345",
    name: "Sarah Wilson",
    dob: "April 15, 1990",
    contact: "(555) 123-4567",
    email: "sarah.wilson@email.com",
  };

  return (
    <div className="bg-white  rounded-xl ">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">
            {patient.name} ({patient.id})
          </h2>
          <p className="text-sm text-gray-500">ADHD Assessment</p>
        </div>
        {/* <button className="text-gray-400 hover:text-gray-600">
          <CloseIcon />
        </button> */}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5">
        {["Basic Info", "Symptoms", "Impact", "History", "Consent"].map(
          (tab, idx) => (
            <button
              key={idx}
              className={`px-4 py-2 text-sm font-medium rounded-t-md ${
                tab === "Basic Info"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      {/* Basic Information Section */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Basic Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <p className="font-medium">Full Name</p>
            <p>{patient.name}</p>
          </div>
          <div>
            <p className="font-medium">Date of Birth</p>
            <p>{patient.dob}</p>
          </div>
          <div>
            <p className="font-medium">Contact Number</p>
            <p>{patient.contact}</p>
          </div>
          <div>
            <p className="font-medium">Email</p>
            <p>{patient.email}</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 border-t pt-4">
        <Button
          variant="outlined"
          startIcon={<PictureAsPdfIcon />}
          sx={{ borderRadius: 2 }}
        >
          Download PDF
        </Button>
        <Button
          variant="outlined"
          startIcon={<NoteAddIcon />}
          sx={{ borderRadius: 2 }}
        >
          Add Notes
        </Button>
      <Button
  variant="contained"
  startIcon={<AssignmentTurnedInIcon />}
  sx={{
    backgroundColor: '#3b82f6', // Tailwind's blue-500
    '&:hover': {
      backgroundColor: '#2563eb', // Tailwind's blue-600
    },
    borderRadius: 2,
    textTransform: 'none',
  }}
>
  Assign Diagnosis
</Button>

      </div>
    </div>
  );
};

export default BasicInfo;
