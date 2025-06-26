import React, { useState } from 'react';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import BasicInfo from './BasicInfo'; // Make sure BasicInfo handles onClose prop

const assessments = [
    {
        id: 1,
        name: 'Sarah Wilson',
        patientId: '#12345',
        status: 'Submitted',
        progress: 5,
        totalSteps: 5,
        submittedDate: 'July 15, 2025',
        riskLevel: 'High',
    },
    {
        id: 2,
        name: 'Michael Brown',
        patientId: '#12346',
        status: 'In Review',
        progress: 4,
        totalSteps: 5,
        submittedDate: 'July 14, 2025',
        riskLevel: 'Moderate',
    },
    {
        id: 3,
        name: 'Emma Davis',
        patientId: '#12347',
        status: 'Not Started',
        progress: 0,
        totalSteps: 5,
        submittedDate: 'July 13, 2025',
        riskLevel: 'Low',
    },
];

const getStatusStyle = (status) => {
    switch (status) {
        case 'Submitted':
            return 'bg-green-100 text-green-600';
        case 'In Review':
            return 'bg-yellow-100 text-yellow-700';
        case 'Not Started':
            return 'bg-gray-100 text-gray-600';
        default:
            return '';
    }
};

const getRiskBadge = (risk) => {
    const base = 'text-xs px-2 py-0.5 rounded-full font-medium text-right';
    switch (risk) {
        case 'High':
            return <span className={`${base} bg-red-100 text-red-600`}>Risk: High</span>;
        case 'Moderate':
            return <span className={`${base} bg-yellow-100 text-yellow-700`}>Risk: Moderate</span>;
        case 'Low':
            return <span className={`${base} bg-green-100 text-green-600`}>Risk: Low</span>;
        default:
            return null;
    }
};

const Assessments = () => {
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAssessment, setSelectedAssessment] = useState(null);

    const openForm = (assessment) => {
        setSelectedAssessment(assessment);
        setOpenDialog(true);
    };

    const closeForm = () => {
        setOpenDialog(false);
        setSelectedAssessment(null);
    };

    return (
        <div className="min-h-screen ">
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-800">Patient Assessments</h1>
                <p className="text-gray-600 mt-1">
                    Manage and review patient assessments with progress and risk insights.
                </p>
            </div>

            {/* Filters */}
            <div className="mb-6 justify-between flex flex-wrap gap-3">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by name or email"
                        className="w-72 pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                <div className="flex gap-4 flex-wrap">
                    <select className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option>Status</option>
                    </select>
                    <select className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option>Sort By</option>
                    </select>
                    <select className="px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                        <option>Assessment Type</option>
                    </select>
                </div>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {assessments.map((a) => (
                    <div key={a.id} className="bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-sm font-semibold text-gray-800">{a.name}</h3>
                                <p className="text-xs text-gray-500">{a.patientId}</p>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusStyle(a.status)}`}>{a.status}</span>
                        </div>

                        <p className="text-sm text-gray-600">
                            {a.progress === 0 ? 'Not Started' : `Step ${a.progress} of ${a.totalSteps} Complete`}
                        </p>

                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div
                                className="bg-blue-500 h-1.5 rounded-full"
                                style={{ width: `${(a.progress / a.totalSteps) * 100}%` }}
                            ></div>
                        </div>

                        <div className="flex justify-between items-center text-xs text-gray-500">
                            <span>Submitted: {a.submittedDate}</span>
                            {getRiskBadge(a.riskLevel)}
                        </div>

                        <button
                            onClick={() => openForm(a)}
                            className="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-2 rounded-md"
                        >
                            Review Assessment
                        </button>
                    </div>
                ))}
            </div>

            {/* Dialog Modal */}
            <Dialog open={openDialog} onClose={closeForm} maxWidth="md" fullWidth>
                <DialogContent className="relative">
                    {/* Close button in the top-right corner */}
                    <IconButton
                        aria-label="close"
                        onClick={closeForm}
                        sx={{ position: 'absolute', top: 8, right: 8 }} // <-- MATERIAL-UI styling
                    >
                        <CloseIcon />
                    </IconButton>

                    {selectedAssessment && (
                        <div className="mt-6">
                            <BasicInfo patient={selectedAssessment} onClose={closeForm} />
                        </div>
                    )}
                </DialogContent>
            </Dialog>

        </div>
    );
};

export default Assessments;
