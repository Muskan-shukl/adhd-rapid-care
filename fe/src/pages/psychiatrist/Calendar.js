import React, { useState, useMemo } from 'react';
import Layout from './Layout';

const Calendar = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [calendarView, setCalendarView] = useState('week'); // 'week' or 'month'
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Calculate current week dates dynamically based on selectedDate
  const weekDates = useMemo(() => {
    const startOfWeek = new Date(selectedDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  }, [selectedDate]);

  // Mock appointments data with dynamic dates relative to current week
  const appointments = useMemo(() => [
    {
      id: 1,
      time: '09:00',
      duration: 30,
      date: new Date(weekDates[0]), // Monday of current week
      patient: 'Sara Malik',
      type: 'General Check-up',
      status: 'completed',
      color: 'green'
    },
    {
      id: 2,
      time: '10:00',
      duration: 45,
      date: new Date(weekDates[1]), // Tuesday of current week
      patient: 'Liza Williams',
      type: 'Exercise Consultation',
      status: 'scheduled',
      color: 'blue'
    },
    {
      id: 3,
      time: '11:00',
      duration: 60,
      date: new Date(weekDates[2]), // Wednesday of current week
      patient: 'Emily Rodriguez',
      type: 'Headache',
      status: 'scheduled',
      color: 'blue'
    },
    {
      id: 4,
      time: '14:00',
      duration: 30,
      date: new Date(weekDates[3]), // Thursday of current week
      patient: 'John Doe',
      type: 'Therapy Session',
      status: 'cancelled',
      color: 'red'
    },
    {
      id: 5,
      time: '15:30',
      duration: 45,
      date: new Date(weekDates[4]), // Friday of current week
      patient: 'Lisa Chen',
      type: 'Follow-up',
      status: 'scheduled',
      color: 'blue'
    },
    {
      id: 6,
      time: '16:00',
      duration: 30,
      date: new Date(weekDates[0]), // Monday of current week - Same day as first
      patient: 'Michael Brown',
      type: 'Initial Assessment',
      status: 'scheduled',
      color: 'blue'
    },
    {
      id: 7,
      time: '09:30',
      duration: 60,
      date: new Date(weekDates[1]), // Tuesday of current week
      patient: 'Jessica Johnson',
      type: 'Routine Checkup',
      status: 'completed',
      color: 'green'
    },
    {
      id: 8,
      time: '13:00',
      duration: 45,
      date: new Date(weekDates[3]), // Thursday of current week
      patient: 'David Wilson',
      type: 'Blood Test Review',
      status: 'scheduled',
      color: 'blue'
    },
    {
      id: 9,
      time: '11:30',
      duration: 30,
      date: new Date(weekDates[2]), // Wednesday of current week
      patient: 'Patient A',
      type: 'Waiting',
      status: 'waiting',
      color: 'yellow'
    }
  ], [weekDates]);

  // Generate time slots for the day
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 18; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 18) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
  };

  // Get days for month view
  const getMonthDates = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    const endDate = new Date(lastDay);
    
    // Adjust to start from Monday
    const startDay = firstDay.getDay();
    if (startDay !== 1) {
      startDate.setDate(startDate.getDate() - (startDay === 0 ? 6 : startDay - 1));
    }
    
    // Adjust to end on Sunday
    const endDay = lastDay.getDay();
    if (endDay !== 0) {
      endDate.setDate(endDate.getDate() + (7 - endDay));
    }

    const dates = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return dates;
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatMonthYear = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isCurrentMonth = (date) => {
    return date.getMonth() === selectedDate.getMonth();
  };

  const navigateDate = (direction) => {
    const newDate = new Date(selectedDate);
    if (calendarView === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setSelectedDate(newDate);
  };

  const getAppointmentForTimeSlot = (date, time) => {
    return appointments.find(apt => 
      apt.time === time && 
      apt.date.toDateString() === date.toDateString()
    );
  };

  const getAppointmentsForDate = (date) => {
    return appointments.filter(apt => 
      apt.date.toDateString() === date.toDateString()
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const timeSlots = generateTimeSlots();
  const monthDates = getMonthDates();

  return (
    <Layout sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Calendar</h1>
            <p className="text-gray-600">Manage your appointments and schedule</p>
          </div>
        </div>

        {/* Calendar Navigation */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            {/* Left: Week/Month Toggle */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setCalendarView('week')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  calendarView === 'week'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setCalendarView('month')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  calendarView === 'month'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Month
              </button>
            </div>

            {/* Center: Navigation */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigateDate(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <div className="text-lg font-semibold text-gray-900 min-w-[200px] text-center">
                {calendarView === 'week' 
                  ? `${formatDate(weekDates[0])} - ${formatDate(weekDates[6])}`
                  : formatMonthYear(selectedDate)
                }
              </div>
              
              <button
                onClick={() => navigateDate(1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            {/* Right: Filter Button */}
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Filter
              </button>
            </div>
          </div>

          {/* Calendar Content */}
          <div className="p-6">
            {calendarView === 'week' ? (
              /* Week View */
              <div className="grid grid-cols-8 gap-px bg-gray-200 rounded-lg overflow-hidden">
                {/* Time column header */}
                <div className="bg-gray-50 p-3 text-center">
                  <span className="text-xs font-medium text-gray-500">Time</span>
                </div>
                
                {/* Day headers */}
                {weekDates.map((date, index) => (
                  <div
                    key={index}
                    className={`bg-gray-50 p-3 text-center ${
                      isToday(date) ? 'bg-blue-50 border-b-2 border-blue-500' : ''
                    }`}
                  >
                    <div className="text-xs font-medium text-gray-500">
                      {date.toLocaleDateString('en-US', { weekday: 'short' })}
                    </div>
                    <div className={`text-sm font-semibold mt-1 ${
                      isToday(date) ? 'text-blue-600' : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </div>
                  </div>
                ))}

                {/* Time slots */}
                {timeSlots.map((time) => (
                  <React.Fragment key={time}>
                    {/* Time label */}
                    <div className="bg-white p-3 flex items-start justify-center border-r border-gray-200">
                      <span className="text-xs text-gray-500">{time}</span>
                    </div>
                    
                                         {/* Day cells */}
                     {weekDates.map((date, dateIndex) => {
                       const appointment = getAppointmentForTimeSlot(date, time);
                       
                       return (
                         <div
                           key={`${date.toDateString()}-${time}`}
                           className="bg-white p-2 min-h-[60px] hover:bg-gray-50 transition-colors cursor-pointer border-r border-gray-200"
                         >
                           {appointment && (
                             <div
                               className={`p-2 rounded text-xs font-medium border ${
                                 appointment.status === 'completed'
                                   ? 'bg-green-100 text-green-800 border-green-200'
                                   : appointment.status === 'scheduled'
                                   ? 'bg-blue-100 text-blue-800 border-blue-200'
                                   : appointment.status === 'cancelled'
                                   ? 'bg-red-100 text-red-800 border-red-200'
                                   : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                               }`}
                             >
                               <div className="font-semibold">{appointment.patient}</div>
                               <div className="text-gray-600 mt-1">{appointment.type}</div>
                             </div>
                           )}
                         </div>
                       );
                     })}
                  </React.Fragment>
                ))}
              </div>
            ) : (
              /* Month View */
              <div>
                {/* Month grid header */}
                <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-t-lg overflow-hidden">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                    <div key={day} className="bg-gray-50 p-3 text-center">
                      <span className="text-xs font-medium text-gray-500">{day}</span>
                    </div>
                  ))}
                </div>

                {/* Month grid */}
                <div className="grid grid-cols-7 gap-px bg-gray-200 rounded-b-lg overflow-hidden">
                  {Array.from({ length: Math.ceil(monthDates.length / 7) }, (_, weekIndex) =>
                    monthDates.slice(weekIndex * 7, (weekIndex + 1) * 7).map((date, dayIndex) => {
                      const dayAppointments = getAppointmentsForDate(date);
                      
                      return (
                        <div
                          key={`${weekIndex}-${dayIndex}`}
                          className={`bg-white p-3 min-h-[140px] hover:bg-gray-50 transition-colors cursor-pointer ${
                            !isCurrentMonth(date) ? 'bg-gray-50 text-gray-400' : ''
                          } ${
                            isToday(date) ? 'bg-blue-50 border-2 border-blue-500' : ''
                          }`}
                        >
                          <div className={`text-sm font-semibold mb-3 ${
                            isToday(date) ? 'text-blue-600' : 
                            isCurrentMonth(date) ? 'text-gray-900' : 'text-gray-400'
                          }`}>
                            {date.getDate()}
                          </div>
                          
                          {/* Appointments for this date */}
                          <div className="space-y-1">
                            {dayAppointments.map((appointment) => (
                              <div
                                key={appointment.id}
                                className={`text-xs p-2 rounded-lg font-medium border-l-4 ${
                                  appointment.status === 'completed'
                                    ? 'bg-green-50 text-green-800 border-green-400'
                                    : appointment.status === 'scheduled'
                                    ? 'bg-blue-50 text-blue-800 border-blue-400'
                                    : 'bg-red-50 text-red-800 border-red-400'
                                } ${
                                  appointment.status === 'cancelled' ? 'opacity-75' : ''
                                }`}
                              >
                                <div className="font-semibold text-xs">{appointment.time}</div>
                                <div className="font-medium truncate">{appointment.patient}</div>
                                <div className="text-xs opacity-75 truncate mt-1">{appointment.type}</div>
                                {appointment.status === 'completed' && (
                                  <div className="flex items-center mt-1">
                                    <svg className="w-3 h-3 text-green-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-xs">Completed</span>
                                  </div>
                                )}
                                {appointment.status === 'cancelled' && (
                                  <div className="flex items-center mt-1">
                                    <svg className="w-3 h-3 text-red-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-xs">Cancelled</span>
                                  </div>
                                )}
                                {appointment.status === 'scheduled' && (
                                  <div className="flex items-center mt-1">
                                    <svg className="w-3 h-3 text-blue-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-xs">Scheduled</span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Calendar;