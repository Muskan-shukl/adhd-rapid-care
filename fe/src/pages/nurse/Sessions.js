import React, { useState, useEffect } from 'react';
import { nurseAPI } from '../../services/api';
import { tokenManager } from '../../services/tokenManager';
import { toast } from 'react-toastify';
import { Video } from 'lucide-react';

const Sessions = () => {
  const [active, setActive] = useState('Today');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [sortBy, setSortBy] = useState('Upcoming');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [updatingSession, setUpdatingSession] = useState(null);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchSessions();
  }, [active, statusFilter, debouncedSearchTerm, sortBy]);

  const fetchSessions = async () => {
    try {
      const user = tokenManager.getUser();
      if (!user || !user.id) {
        toast.error('User information not found');
        return;
      }

      // Calculate date range based on active filter
      let dateFrom, dateTo;
      const today = new Date();
      // Ensure we're working with dates in local timezone
      today.setHours(0, 0, 0, 0);

      if (active === 'Today') {
        // Format date in YYYY-MM-DD format using local timezone
        dateFrom = today.toLocaleDateString('en-CA'); // en-CA gives YYYY-MM-DD format
        dateTo = dateFrom;
      } else if (active === 'This Week') {
        const firstDay = new Date(today);
        firstDay.setDate(today.getDate() - today.getDay()); // Get Sunday
        const lastDay = new Date(firstDay);
        lastDay.setDate(firstDay.getDate() + 6); // Get Saturday
        dateFrom = firstDay.toLocaleDateString('en-CA');
        dateTo = lastDay.toLocaleDateString('en-CA');
      } else if (active === 'This Month') {
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        dateFrom = firstDay.toLocaleDateString('en-CA');
        dateTo = lastDay.toLocaleDateString('en-CA');
      }

      const params = {
        dateFrom,
        dateTo,
        ...(statusFilter !== 'All Status' && { status: statusFilter.toLowerCase() }),
        ...(debouncedSearchTerm && { patientName: debouncedSearchTerm }),
        sortBy: sortBy.toLowerCase()
      };

      const response = await nurseAPI.getNurseSchedule(user.id, params);
      
      const formattedSessions = response.sessions.map(session => ({
        _id: session._id,
        startTime: session.startTime || 'N/A',
        endTime: session.endTime || 'N/A',
        patientName: session.patientId?.name || 'Unknown Patient',
        sessionType: session.sessionType || 'monthly_checkin',
        status: session.status || 'scheduled',
        date: new Date(session.date).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        sessionMode: session.sessionMode || 'video',
        aiReviewed: session.aiReviewed || false
      }));

      setSessions(formattedSessions);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleStartSession = async (sessionId) => {
    try {
      setUpdatingSession(sessionId);
      await nurseAPI.updateSessionStatus(sessionId, 'in_progress');
      toast.success('Session started successfully');
      await fetchSessions();
    } catch (error) {
      console.error('Error starting session:', error);
      toast.error('Failed to start session');
    } finally {
      setUpdatingSession(null);
    }
  };

  const formatSessionType = (type) => {
    if (!type) return 'Monthly Check-in';
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const formatStatus = (status) => {
    if (!status) return 'N/A';
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const canJoinSession = (session) => {
    // This is a placeholder. In a real app, you'd check if the session is in 'scheduled' or 'in_progress' status
    // and if the current user is the nurse assigned to the session.
    // For now, we'll assume any session can be joined if it's video and not already in progress.
    return session.sessionMode === 'video' && session.status !== 'in_progress';
  };

  const handleJoinSession = (session) => {
    if (canJoinSession(session)) {
      window.location.href = `/nurse/video-call/${session._id}`;
    } else {
      toast.info('You cannot join this session right now.');
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Sessions</h1>
        <p className="text-gray-600 mt-2">Track your session history, progress, and upcoming appointments in one place.</p>
      </div>

      <div className="flex justify-between items-center mb-6">
        {/* Time Range Tabs */}
        <div className="inline-flex rounded-md shadow-sm bg-white border border-gray-200" role="group">
          <button
            onClick={() => setActive('Today')}
            className={`px-4 py-2 text-sm font-medium ${
              active === 'Today'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            } ${active === 'Today' ? '' : 'border-r border-gray-200'}`}
          >
            Today
          </button>
          <button
            onClick={() => setActive('This Week')}
            className={`px-4 py-2 text-sm font-medium ${
              active === 'This Week'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            } ${active === 'This Week' ? '' : 'border-r border-gray-200'}`}
          >
            This Week
          </button>
          <button
            onClick={() => setActive('This Month')}
            className={`px-4 py-2 text-sm font-medium ${
              active === 'This Month'
                ? 'bg-blue-500 text-white'
                : 'bg-white text-gray-700 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            This Month
          </button>
        </div>

        <div className="flex gap-3">
          {/* Search Bar */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by patient name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-4 py-2 border border-gray-300 rounded-md w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <svg
              className="absolute left-2.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option>All Status</option>
            <option>Scheduled</option>
            <option>Completed</option>
            <option>Cancelled</option>
            <option>In Progress</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option>Upcoming</option>
            <option>Recent</option>
            <option>Patient Name</option>
          </select>
        </div>
      </div>

      {/* Sessions List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : sessions.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mode</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sessions.map((session) => (
                  <tr key={session._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{session.date}</div>
                      <div className="text-sm text-gray-500">{session.startTime} - {session.endTime}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{session.patientName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatSessionType(session.sessionType)}</div>
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{session.sessionMode === 'video' ? 'Video Call' : 'Phone Call'}</div>
                  </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        session.status === 'completed' ? 'bg-green-100 text-green-800' :
                        session.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                        session.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {formatStatus(session.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        {session.status === 'scheduled' && session.sessionMode === 'video' && (
                          <button
                            onClick={() => handleStartSession(session._id)}
                            disabled={updatingSession === session._id}
                            className={`flex items-center gap-1 ${
                              updatingSession === session._id
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-blue-500 hover:bg-blue-600'
                            } text-white px-3 py-1.5 rounded-md font-medium`}
                          >
                            {updatingSession === session._id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            ) : (
                              <>
                                <Video className="w-4 h-4" />
                                Start Session
                              </>
                            )}
                          </button>
                        )}
                        {session.aiReviewed && (
                          <button
                            onClick={() => window.location.href = `/monthly-assessment-result/${session._id}`}
                            className="px-3 py-1 bg-purple-100 text-purple-700 rounded-md hover:bg-purple-200 transition-colors"
                          >
                            AI Results
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="flex flex-col items-center justify-center py-12">
          <div className="rounded-full bg-gray-100 p-3 mb-4">
            <svg className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No sessions found</h3>
          <p className="mt-1 text-sm text-gray-500">No sessions match your current filters.</p>
          </div>
        )}
    </div>
  );
};

export default Sessions; 