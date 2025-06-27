import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  bookingAPI,
  canProceedWithBooking,
  validateBookingData,
  handleAPIError,
  processPaymentSuccess,
  sessionAPI
} from '../services/api';
import { tokenManager } from '../services/tokenManager';

const SuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingData, setBookingData] = useState(null);
  const [sessionData, setSessionData] = useState(null);

  const stripeSessionId = searchParams.get('stripe_session_id');
  const sessionId = searchParams.get('session_id'); // MongoDB session ID
  const bookingParam = searchParams.get('booking');

  useEffect(() => {
    const fetchSessionById = async (id) => {
      try {
        setLoading(true);
        setError('');
        console.log('Fetching session by ID:', id);
        
        // Fetch session by ID from API
        const response = await bookingAPI.getSessionById(id);
        console.log('Session response:', response);
        
        if (response && response.session) {
          const session = response.session;
          setSessionData(session);
          
          // Extract booking data from session
          setBookingData({
            doctorName: session.doctor?.name || session.doctorId?.name,
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            doctorId: session.doctor?.id || session.doctorId?._id,
            patientId: session.patient?.id || session.patientId?._id,
          });
          setLoading(false);
        } else {
          setError('Session not found.');
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching session:', err);
        setError('Failed to fetch session details.');
        setLoading(false);
      }
    };

    const doProcessPaymentSuccess = async () => {
      try {
        if (!canProceedWithBooking()) {
          setError('Authentication required. Please log in.');
          setLoading(false);
          return;
        }

        // Priority 1: If we have a MongoDB session ID, fetch the session directly
        if (sessionId) {
          await fetchSessionById(sessionId);
          return;
        }

        // Priority 2: If we have booking data and Stripe session ID, process the booking
        if (bookingParam && stripeSessionId) {
          const booking = JSON.parse(decodeURIComponent(bookingParam));
          setBookingData(booking);
          
          console.log('Processing payment success with booking:', booking);
          const bookingResponse = await processPaymentSuccess(booking, navigate);
          console.log('Booking response:', bookingResponse);
          
          if (!bookingResponse || !bookingResponse.session) {
            setError(
              bookingResponse && bookingResponse.message
                ? bookingResponse.message
                : 'Booking failed. Please try again or contact support.'
            );
            setLoading(false);
            return;
          }

          // Set session data from the booking response
          setSessionData(bookingResponse.session);
          
          // Update URL to include the MongoDB session ID for future reference
          const newUrl = new URL(window.location);
          newUrl.searchParams.set('session_id', bookingResponse.sessionId);
          newUrl.searchParams.delete('stripe_session_id');
          window.history.replaceState({}, '', newUrl);
          
          setLoading(false);
        } else {
          setError('Booking information not found.');
          setLoading(false);
        }
      } catch (err) {
        console.error('Error in payment success processing:', err);
        setError(handleAPIError(err, 'Failed to complete booking. Please contact support.'));
        setLoading(false);
      }
    };

    doProcessPaymentSuccess();
  }, [stripeSessionId, sessionId, bookingParam, navigate]);

  // Debug information (remove in production)
  const debugInfo = {
    sessionId: sessionData?.id || sessionData?._id,
    doctorId: sessionData?.doctor?.id || sessionData?.doctorId?._id,
    patientId: sessionData?.patient?.id || sessionData?.patientId?._id,
    date: sessionData?.date,
    status: sessionData?.status,
    urlParams: {
      stripeSessionId,
      sessionId,
      hasBookingParam: !!bookingParam
    }
  };

  const appointmentDetails = {
    doctor: {
      name: bookingData?.doctorName || sessionData?.doctor?.name || sessionData?.doctorId?.name || 'Unknown Doctor',
      specialization: 'Psychiatrist, MBBS, MD',
      image: sessionData?.doctor?.profileImage || sessionData?.doctorId?.profileImage || 'https://i.pravatar.cc/150?img=1',
    },
    date: bookingData?.date || sessionData?.date,
    formattedDate: new Date(bookingData?.date || sessionData?.date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    time: `${bookingData?.startTime || sessionData?.startTime} – ${bookingData?.endTime || sessionData?.endTime}`,
    location: 'Online Session (Zoom)',
    duration: sessionData?.duration
      ? `${sessionData.duration} minutes`
      : 'N/A',
    sessionId: sessionData?._id || sessionData?.id
  };

  const generateGoogleCalendarLink = () => {
    if (!appointmentDetails) return '#';

    const title = encodeURIComponent(`Session with ${appointmentDetails.doctor.name}`);
    const location = encodeURIComponent("Zoom Meeting");
    const details = encodeURIComponent("Please complete the assessment before your session.");

    // Defensive: check for valid date/time values
    if (!appointmentDetails.date || !appointmentDetails.time) {
      alert('Invalid session date/time. Cannot generate calendar link.');
      return '#';
    }

    // Extract start and end times from the time string (format: "HH:MM AM – HH:MM PM")
    const timeMatch = appointmentDetails.time.match(/(\d{1,2}:\d{2}\s*[AP]M)\s*–\s*(\d{1,2}:\d{2}\s*[AP]M)/);
    if (!timeMatch) {
      alert('Invalid time format. Cannot generate calendar link.');
      return '#';
    }

    const startTime = timeMatch[1].trim();
    const endTime = timeMatch[2].trim();

    // Convert date and time to ISO format
    const dateTime = new Date(`${appointmentDetails.date}T${startTime}`);
    const endDateTime = new Date(`${appointmentDetails.date}T${endTime}`);

    // Defensive: check for valid Date objects
    if (isNaN(dateTime.getTime()) || isNaN(endDateTime.getTime())) {
      alert('Invalid session date/time. Cannot generate calendar link.');
      return '#';
    }
    
    const start = dateTime.toISOString().replace(/[-:]/g, "").replace(".000Z", "Z");
    const end = endDateTime.toISOString().replace(/[-:]/g, "").replace(".000Z", "Z");

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}&sf=true&output=xml`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
        <main className="flex-grow flex flex-col items-center justify-center px-4 py-10">
          <div className="w-full max-w-xl">
            {/* Header Skeleton */}
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-200 rounded-full mb-4 animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded animate-pulse w-48 mx-auto mb-2"></div>
              <div className="h-4 bg-gray-200 rounded animate-pulse w-64 mx-auto"></div>
            </div>

            {/* Appointment Card Skeleton */}
            <div className="bg-white rounded-2xl shadow-md p-10 border border-gray-100 mb-6">
              {/* Doctor Info Skeleton */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-32 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-40"></div>
                </div>
              </div>

              {/* Details Grid Skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 mb-6">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="w-4 h-4 bg-gray-200 rounded animate-pulse mt-1"></div>
                    <div className="flex-1">
                      <div className="h-3 bg-gray-200 rounded animate-pulse w-16 mb-1"></div>
                      <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Join Button Skeleton */}
              <div className="w-full h-12 bg-gray-200 rounded-lg mb-2 animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded animate-pulse w-48 mx-auto mb-5"></div>

              {/* Calendar + Dashboard Buttons Skeleton */}
              <div className="grid grid-cols-2 gap-3">
                <div className="h-10 bg-gray-200 rounded-md animate-pulse"></div>
                <div className="h-10 bg-gray-200 rounded-md animate-pulse"></div>
              </div>
            </div>

            {/* Important Info Skeleton */}
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
              </div>
              <div className="space-y-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse flex-1"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Booking Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/doctors')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Invalid booking data</p>
          <button
            onClick={() => navigate('/doctors')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const importantInfo = [
    "You'll receive a reminder 15 minutes before your session",
    'Please complete your assessment beforehand',
    'Need help? Contact support at support@adhdrapidcare.com',
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      <main className="flex-grow flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-xl">
          {/* Header */}
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500 rounded-full mb-4">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-2xl font-semibold text-blue-600 mb-1">
              {stripeSessionId ? 'Payment Successful!' : 'Booking Confirmed!'}
            </h2>
            <p className="text-gray-500 text-sm">Your session has been booked and confirmed</p>
          </div>

          {/* Appointment Card */}
          <div className="bg-white rounded-2xl shadow-md p-10 border border-gray-100 mb-6">
            {/* Doctor Info */}
            <div className="flex items-center gap-4 mb-6">
              <img src={appointmentDetails.doctor.image} alt={appointmentDetails.doctor.name} className="w-12 h-12 rounded-full object-cover" />
              <div>
                <h2 className="text-base font-semibold text-gray-900">{appointmentDetails.doctor.name}</h2>
                <p className="text-sm text-gray-500">{appointmentDetails.doctor.specialization}</p>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 text-sm text-gray-700 mb-6">
              <DetailItem icon="calendar" label="Date" value={appointmentDetails.formattedDate} />
              <DetailItem icon="time" label="Time" value={appointmentDetails.time} />
              <DetailItem icon="location" label="Location" value={appointmentDetails.location} />
              <DetailItem icon="duration" label="Duration" value={appointmentDetails.duration} />
            </div>

            <button
              className="w-full bg-blue-300 text-white font-semibold py-3 rounded-lg mb-2 cursor-not-allowed opacity-50"
              disabled
            >
              Join Zoom Meeting
            </button>
            <p className="text-center text-xs text-gray-400 mb-5">
              Link will be available 24 hours before session
            </p>

            {/* Calendar + Dashboard Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => window.open(generateGoogleCalendarLink(), '_blank')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-blue-400 text-blue-600 text-sm font-medium rounded-md hover:bg-blue-50 transition-all"
              >
                <GoogleIcon />
                Add to Google Calendar
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center justify-center px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-all"
              >
                Go to Dashboard
              </button>
            </div>
          </div>

          {/* Important Info */}
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
            <h3 className="flex items-center gap-2 font-semibold text-gray-900 mb-4 text-sm">
              <InfoIcon />
              Important Information
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              {importantInfo.map((info, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{info}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Debug Information (remove in production) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
              <h3 className="flex items-center gap-2 font-semibold text-yellow-800 mb-4 text-sm">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Debug Information
              </h3>
              <div className="text-xs text-yellow-700 space-y-2">
                <div><strong>Session ID:</strong> {debugInfo.sessionId}</div>
                <div><strong>Doctor ID:</strong> {debugInfo.doctorId}</div>
                <div><strong>Patient ID:</strong> {debugInfo.patientId}</div>
                <div><strong>Date:</strong> {debugInfo.date}</div>
                <div><strong>Status:</strong> {debugInfo.status}</div>
                <div><strong>URL Params:</strong> {JSON.stringify(debugInfo.urlParams)}</div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// Detail Item Component
const DetailItem = ({ icon, label, value }) => {
  const icons = {
    calendar: (
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    time: (
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    location: (
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    duration: (
      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return (
    <div className="flex items-start gap-3">
      <div className="mt-1">{icons[icon]}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  );
};

// Google Calendar Icon
const GoogleIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.42-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.82l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    <path fill="none" d="M0 0h48v48H0z" />
  </svg>
);

// Info Icon
const InfoIcon = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default SuccessPage;
