import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import BasicInfo from './BasicInfo'; // Make sure BasicInfo handles onClose prop
import { assessmentAPI } from '../../services/api';
import { useNavigate } from 'react-router-dom';

const Assessments = () => {
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedAssessment, setSelectedAssessment] = useState(null);
    const [assessments, setAssessments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        const doctorId = user?._id || user?.id;
        if (!doctorId) return;
        assessmentAPI.getAssessmentsForDoctor(doctorId)
            .then(res => {
                setAssessments(res.assessments || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const getProgress = (responses) => {
        const requiredSections = ['basicInfo', 'symptoms', 'impact', 'History', 'consent'];
        return requiredSections.filter(section => responses && responses[section]).length;
    };

    const openForm = (assessment) => {
        setSelectedAssessment(assessment);
        setOpenDialog(true);
    };

    const closeForm = () => {
        setOpenDialog(false);
        setSelectedAssessment(null);
    };

    if (loading) return <div>Loading...</div>;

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
                    <div key={a._id} className="bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-2">
                        <div>
                            <h3 className="text-sm font-semibold text-gray-800">{a.patient?.name || 'Unknown'}</h3>
                            <p className="text-xs text-gray-500">{a.patient?._id || ''}</p>
                            <p>Status: <span className="font-medium">{a.status}</span></p>
                            {/* Progress Bar */}
                            <div className="w-full bg-gray-200 rounded-full h-1.5 my-2">
                                <div
                                    className="bg-blue-500 h-1.5 rounded-full"
                                    style={{ width: `${(getProgress(a.responses) / 5) * 100}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-600 mb-1">
                                {getProgress(a.responses) === 0
                                    ? 'Not Started'
                                    : `Step ${getProgress(a.responses)} of 5 Complete`}
                            </p>
                            <p>Risk: <span className="font-medium">{a.riskFlags?.[0]}</span></p>
                        </div>
                        <button
                            onClick={() => navigate(`/psy/patient/assessment/${a._id}`)}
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
