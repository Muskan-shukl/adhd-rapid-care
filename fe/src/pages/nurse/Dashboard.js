import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Video, CalendarDays, StickyNote, Users, User } from 'lucide-react';
import { nurseAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';
import { toast } from 'react-toastify';
import { getImageUrl } from '../../utils/imageUtils';
import PatientDetailsPopup from '../../components/PatientDetailsPopup';

const NurseDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user")) || { name: "User" };
  const today = new Date();
  const formattedDate = today.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });

  const [loading, setLoading] = useState(true);
  const [todaySessions, setTodaySessions] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    todaySessions: 0,
    pendingSessions: 0,
    completedThisMonth: 0,
    assignedPatientsCount: 0
  });
  const [assignedPatients, setAssignedPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);

  const fetchDashboardData = async () => {
    try {
      const user = tokenManager.getUser();
      if (!user || !user.id) {
        toast.error('User information not found');
        return;
      }

      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split('T')[0];

      // Fetch all data in parallel
      const [statsResponse, sessionsResponse, patientsResponse] = await Promise.all([
        nurseAPI.getNurseDashboardStats(user.id),
        nurseAPI.getNurseSchedule(user.id, { date: today }),
        nurseAPI.getNurseAssignedPatients(user.id)
      ]);

      // Set dashboard stats
      setDashboardStats(statsResponse);

      // Set assigned patients
      setAssignedPatients(patientsResponse.patients);

      // Validate and format sessions data
      const validSessions = sessionsResponse.sessions
        .filter(session => session.status !== 'completed') // Filter out completed sessions
        .map(session => ({
          _id: session._id,
          startTime: session.startTime || 'N/A',
          endTime: session.endTime || 'N/A',
          patientName: session.patientName || session.patientId?.name || 'Unknown Patient', // Try patientName first
          sessionType: session.sessionType || 'Regular Session',
          status: session.status || 'scheduled',
          sessionMode: session.sessionMode || 'video',
          aiReviewed: session.aiReviewed || false,
          zoomStartUrl: session.zoomStartUrl,
          zoomJoinUrl: session.zoomJoinUrl,
          monthlyAssessmentCompleted: session.monthlyAssessmentCompleted || false,
          sendMail: session.sendMail || false,
          totalSessions: session.totalSessions || 1
        }));

      setTodaySessions(validSessions);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    // Filter patients based on search query
    if (searchQuery.trim()) {
      const filtered = assignedPatients.filter(patient => 
        patient.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredPatients(filtered);
    } else {
      setFilteredPatients(assignedPatients);
    }
  }, [searchQuery, assignedPatients]);

  const stats = {
    todaySessions: 6,
    pendingSessions: 3,
    assignedPatientsCount: 28
  };

  const patients = [
    {
      name: "Sarah Wilson",
      diagnosis: "ADHD / Under Review",
      status: "Active",
      nextVisit: "22 June 2025 at 10:00 AM",
      image: "/images/Akriti Mehta.png"
    },
    {
      name: "Michael Brown",
      diagnosis: "ADHD / Confirmed",
      status: "Paused",
      nextVisit: "25 June 2025 at 2:00 PM",
      image: "/images/Akriti Mehta.png"
    }
  ];

  const handleStartSession = async (session) => {
    try {
      // Update session status to in_progress
      await nurseAPI.updateNurseSessionStatus(session._id, 'in_progress');

      // Open Zoom meeting in new tab if it's a video session
      if (session.sessionMode === 'video' && session.zoomStartUrl) {
        window.open(session.zoomStartUrl, '_blank', 'noopener,noreferrer');
      }

      // Refresh the dashboard data
      fetchDashboardData();
      toast.success('Session started successfully');
    } catch (error) {
      console.error('Error starting session:', error);
      toast.error('Failed to start session. Please try again.');
    }
  };

  const handleCompleteSession = async (session) => {
    try {
      // Update session status to completed
      await nurseAPI.updateNurseSessionStatus(session._id, 'completed');

      // Refresh the dashboard data
      fetchDashboardData();
      toast.success('Session completed successfully');
    } catch (error) {
      console.error('Error completing session:', error);
      toast.error('Failed to complete session. Please try again.');
    }
  };

  const formatSessionType = (type) => {
    if (!type) return 'Regular Session';
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const checkSessionActive = (session) => {
    const now = new Date();
    const sessionDate = new Date(session.date);
    const [time, period] = session.startTime.split(' ');
    const [hours, minutes] = time.split(':');
    let sessionHours = parseInt(hours);

    if (period === 'PM' && sessionHours !== 12) {
      sessionHours += 12;
    } else if (period === 'AM' && sessionHours === 12) {
      sessionHours = 0;
    }

    sessionDate.setHours(sessionHours, parseInt(minutes), 0, 0);

    // Get current time and session time in minutes since midnight
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const sessionMinutes = sessionHours * 60 + parseInt(minutes);
    
    // Calculate difference in minutes
    const minutesDiff = sessionMinutes - currentMinutes;

    // Active if within 10 minutes before start time
    return minutesDiff <= 10 && minutesDiff >= 0;
  };

  // Add this function to handle opening the popup
  const handleViewProfile = (patient, e) => {
    e.preventDefault();
    setSelectedPatient(patient);
  };

  // Modify the renderAssignedPatients function
  const renderAssignedPatients = () => (
    <div className="bg-white shadow rounded-lg p-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
        <h2 className="text-lg font-semibold text-gray-800">Assigned Patients</h2>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-64 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table Header */}
      <div className="hidden md:grid grid-cols-4 gap-4 px-4 py-2 bg-gray-50 rounded-t-lg text-sm font-medium text-gray-600">
        <div>Patient Name</div>
        <div>Diagnosis Status</div>
        <div>Subscription</div>
      
        <div>Actions</div>
      </div>

      {/* Table Content */}
      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : filteredPatients.length > 0 ? (
          filteredPatients.map((patient) => (
            <div key={patient._id} className="grid md:grid-cols-4 gap-4 p-4 border rounded-lg items-center">
              {/* Patient Name & Image */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                  {patient.user.profileImage ? (
                    <img
                      src={getImageUrl(patient.user.profileImage)}
                      alt={patient.user.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-6 h-6 text-gray-500" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{patient.user.name}</h3>
                </div>
              </div>

              {/* Diagnosis Status */}
              <div className="text-sm text-gray-600">
                {patient.diagnosis || 'ADHD / Under Review'}
              </div>

              {/* Subscription Status */}
              <div>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  patient.subscription_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {patient.subscription_status || 'Active'}
                </span>
              </div>

             

              {/* Actions */}
              <div>
                <button
                  onClick={(e) => handleViewProfile(patient, e)}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View Profile
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-4 text-gray-500">
            No patients found
          </div>
        )}
      </div>

      {/* Add the PatientDetailsPopup */}
      {selectedPatient && (
        <PatientDetailsPopup
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
        />
      )}
    </div>
  );

  return (
    <div className=" ">
      {/* Top Stats */}
      <div className="mb-6 md:mb-8">
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
          Welcome back, Nurse {user?.name?.split(' ')[0]?.charAt(0)?.toUpperCase() + user?.name?.split(' ')[0]?.slice(1) || 'User'}
        </h2>
        <p className="text-gray-600 mt-2">{formattedDate}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-2xl p-4 border border-gray-200 shadow-md bg-green-50">
          <div className="w-fit mb-3">
            <span className="bg-green-100 text-green-600 p-2 rounded-lg inline-flex items-center justify-center">
              <CalendarDays className="w-5 h-5" />
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{dashboardStats.todaySessions}</p>
          <div className="flex items-center justify-between mt-1">
            <span className="text-sm text-gray-500">Sessions Today</span>
            <span className="text-sm text-green-600 font-medium">+2 from yesterday</span>
          </div>
        </div>

        {/* <div className="rounded-2xl p-4 border border-gray-200 shadow-md bg-yellow-50">
          <div className="w-fit mb-3">
            <span className="bg-yellow-100 text-yellow-600 p-2 rounded-lg inline-flex items-center justify-center">
              <StickyNote className="w-5 h-5" />
            </span>
          </div>
          <span className="text-2xl font-bold text-gray-900">{dashboardStats.pendingSessions}</span>
          <div className="flex items-center justify-between mt-1">
            <div className="text-sm text-gray-500">Notes Pending</div>
            <span className="text-sm text-yellow-600 font-medium">Action required</span>
          </div>
        </div> */}

        <div className="rounded-2xl p-4 border border-gray-200 shadow-md bg-purple-50">
          <div className="w-fit mb-3">
            <span className="bg-purple-100 text-purple-600 p-2 rounded-lg inline-flex items-center justify-center">
              <Users className="w-5 h-5" />
            </span>
          </div>
          <span className="text-2xl font-bold text-gray-900">{dashboardStats.assignedPatientsCount}</span>
          <div className="flex items-center justify-between mt-1">
            <div className="text-sm text-gray-500">Active Patients</div>
            <span className="text-sm text-purple-600 font-medium">All on track</span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Today's Sessions */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white shadow rounded-lg p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Today's Sessions</h2>
              {todaySessions.length > 3 && (
                <Link 
                  to="/nurse/sessions"
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  View All
                </Link>
              )}
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : todaySessions.length > 0 ? (
                todaySessions.slice(0, 3).map((session) => (
                  <div key={session._id} className="flex justify-between items-center p-4 border border-gray-200 rounded-lg bg-white hover:border-blue-400 hover:bg-blue-50 transition mb-3">
                    <div>
                      <div className="flex items-center gap-2 text-gray-600 font-medium">
                        <span>{session.startTime} - {session.endTime}</span>
                        {session.sessionMode === 'video' && <Video className="w-4 h-4" />}
                      </div>
                      
                      <div className="text-sm text-gray-500">{session.patientName}</div>
                      <div className="text-sm text-gray-500">{formatSessionType(session.sessionType)}</div>
                      {session.totalSessions > 1 && session.sessionType === 'monthly_checkin' && session.sendMail && !session.monthlyAssessmentCompleted && (
                        <div className="text-sm text-red-600">
                          * Monthly assessment not completed
                        </div>
                      )}
                      {session.status === 'missed' ? (
                        <div className="text-sm text-red-600">
                          * Session expired
                        </div>
                      ) : !checkSessionActive(session) && session.status === 'scheduled' && (
                        <div className="text-sm text-gray-600">
                          * Session will be active 10 minutes before start time
                        </div>
                      )}
                    </div>
                  
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        session.status === 'completed' ? 'bg-green-100 text-green-800' :
                        session.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        session.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        session.status === 'missed' ? 'bg-gray-100 text-gray-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {session.status.split('_').map(word => 
                          word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                        ).join(' ')}
                      </span>

                      {/* Show different buttons based on session status */}
                      {session.status === 'scheduled' && session.sessionMode === 'video' && (
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => {
                              const isActive = checkSessionActive(session);
                              if (!isActive) return;
                              if (session.totalSessions > 1 && session.sessionType === 'monthly_checkin' && session.sendMail && !session.monthlyAssessmentCompleted) return;
                              handleStartSession(session);
                            }}
                            disabled={!checkSessionActive(session) || 
                                     (session.totalSessions > 1 && 
                                      session.sessionType === 'monthly_checkin' && 
                                      session.sendMail && 
                                      !session.monthlyAssessmentCompleted)}
                            className={`flex items-center gap-1 ${
                              !checkSessionActive(session) || 
                              (session.totalSessions > 1 && 
                               session.sessionType === 'monthly_checkin' && 
                               session.sendMail && 
                               !session.monthlyAssessmentCompleted)
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : 'bg-blue-500 hover:bg-blue-600'
                            } text-white text-sm px-3 py-1.5 rounded-md font-medium`}
                          >
                            <Video className="w-4 h-4 text-white" />
                            Start Video Session
                          </button>
                        </div>
                      )}

                      {session.status === 'in_progress' && session.sessionMode === 'video' && (
                        <button
                          onClick={() => handleCompleteSession(session)}
                          className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1.5 rounded-md font-medium"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                          </svg>
                          Complete
                        </button>
                      )}

                      {session.aiReviewed && (
                        <button
                          onClick={() => window.open(`/monthly-assessment-result/${session._id}`, '_blank')}
                          className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-md hover:bg-purple-200 transition-colors"
                        >
                          AI Results
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  No sessions scheduled for today
                </div>
              )}
            </div>
          </div>

          {/* Assigned Patients */}
          {renderAssignedPatients()}
        </div>

        {/* Alerts & Quick Actions */}
        <div className="space-y-6">
          {/* Alerts */}
          <div className="bg-white shadow rounded-lg p-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Alerts & Reminders</h2>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3 bg-red-50 text-red-700 px-4 py-3 rounded-lg">
                <svg className="w-5 h-5 mt-0.5 text-red-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M12 4a8 8 0 100 16 8 8 0 000-16z" />
                </svg>
                <span>3 session notes pending completion</span>
              </li>
              <li className="flex items-start gap-3 bg-yellow-50 text-yellow-800 px-4 py-3 rounded-lg">
                <img src="/images/MARGIN_WRAPPER.svg" alt="Reminder Icon" className="w-5 h-5 object-contain" />
                <span>2 patients due for review</span>
              </li>
              <li className="flex items-start gap-3 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg">
                <svg className="w-5 h-5 mt-0.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M12 4a8 8 0 100 16 8 8 0 000-16z" />
                </svg>
                <span>New protocol update available</span>
              </li>
            </ul>
          </div>

          {/* Quick Actions */}
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-3 text-sm">
              <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
                <img src="/images/SVG (11).svg" alt="Note" className="w-5 h-5 object-contain" />
                Add Clinical Note
              </button>
              <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
                <img src="/images/SVG (13).svg" alt="Sessions" className="w-5 h-5 object-contain" />
                View All Sessions
              </button>
              <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
                <img src="/images/SVG (12).svg" alt="Reports" className="w-5 h-5 object-contain" />
                Download Reports
              </button>
              <button className="flex items-center gap-3 text-gray-900 border border-gray-200 px-4 py-4 rounded-md hover:bg-gray-50 transition">
                <img src="/images/h216.svg" alt="Admin" className="w-5 h-5 object-contain" />
                Contact Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NurseDashboard;
