const twilio = require('twilio');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const moment = require('moment-timezone');

// Check if we're in test mode
const TEST_MODE = process.env.NODE_ENV === 'test' || !process.env.TWILIO_ACCOUNT_SID;

// Initialize Twilio client if not in test mode
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;

console.log('SMS Service Configuration:', {
  mode: TEST_MODE ? 'test' : 'production',
  accountSid: accountSid ? 'configured' : 'missing',
  authToken: authToken ? 'configured' : 'missing',
  phoneNumber: process.env.TWILIO_PHONE_NUMBER || 'using default'
});

const client = TEST_MODE ? null : twilio(accountSid, authToken);

// Use your Twilio phone number here
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || '+15017122661';

// Mock SMS storage for test mode
const testModeSMS = new Map();

// Format phone number to E.164 format
const formatPhoneNumber = (phone) => {
  console.log('Original phone:', phone);
  let formatted = phone.replace(/[^\d+]/g, '');
  
  if (!formatted.startsWith('+')) {
    formatted = '+91' + formatted;
  }
  
  console.log('Formatted phone:', formatted);
  return formatted;
};

// Questions for weekly monitoring
const MONITORING_QUESTIONS = {
  start: 'Welcome to your weekly ADHD check-in. Please reply with YES to start.',
  symptom: "On a scale of 1-10, how would you rate your ADHD symptoms this week? (1=mild, 10=severe)",
  mood: "On a scale of 1-10, how would you rate your overall mood this week? (1=very low, 10=very good)",
  focus: "On a scale of 1-10, how would you rate your ability to focus this week? (1=poor, 10=excellent)",
  sleep: "On a scale of 1-10, how would you rate your sleep quality this week? (1=poor, 10=excellent)",
  appetite: "On a scale of 1-10, how would you rate your appetite this week? (1=poor, 10=excellent)",
  productivity: "On a scale of 1-10, how would you rate your productivity this week? (1=poor, 10=excellent)",
  adherence: "Have you been taking your medication as prescribed? Reply with: YES, MOST_DAYS, SOME_DAYS, RARELY, or NA",
  sideEffects: "Are you experiencing any side effects? If yes, please describe them briefly.",
  concerns: "Do you have any concerns you'd like to discuss with your nurse?"
};

// Send SMS using either Twilio or test mode
const sendSMS = async (to, body) => {
  const formattedTo = formatPhoneNumber(to);
  
  if (TEST_MODE) {
    console.log('Test Mode SMS:', { to: formattedTo, body });
    // Store SMS in test storage
    const messages = testModeSMS.get(formattedTo) || [];
    messages.push({
      body,
      sentAt: new Date(),
      status: 'delivered'
    });
    testModeSMS.set(formattedTo, messages);
    return { sid: 'TEST_' + Date.now(), status: 'delivered' };
  } else {
    return await client.messages.create({
      body,
      to: formattedTo,
      from: TWILIO_PHONE_NUMBER
    });
  }
};

const twilioService = {
  // Start weekly monitoring for a patient
  startWeeklyMonitoring: async (patientId, phone) => {
    try {
      const formattedPhone = formatPhoneNumber(phone);

      // Create weekly monitoring record
      const weeklyMonitoring = new WeeklyMonitoring({
        patientId,
        weekStartDate: moment().startOf('week'),
        smsSentAt: new Date(),
        status: 'pending',
        flaggedForNurse: false,
        currentQuestion: 'start'
      });

      // Save monitoring record first
      await weeklyMonitoring.save();

      try {
        // Send initial SMS
        const message = await sendSMS(formattedPhone, MONITORING_QUESTIONS.start);
        console.log('SMS sent:', {
          to: formattedPhone,
          messageId: message.sid,
          status: message.status
        });

        // Update monitoring status
        weeklyMonitoring.status = 'in_progress';
        await weeklyMonitoring.save();

      } catch (smsError) {
        console.error('SMS Error:', {
          code: smsError.code,
          message: smsError.message,
          status: smsError.status
        });
        
        weeklyMonitoring.status = 'error';
        weeklyMonitoring.lastError = `SMS Error: ${smsError.message}`;
        await weeklyMonitoring.save();
        
        throw smsError;
      }

      return weeklyMonitoring;
    } catch (error) {
      console.error('Error starting weekly monitoring:', error);
      throw error;
    }
  },

  // Handle incoming SMS responses
  handleResponse: async (from, message) => {
    try {
      const formattedFrom = formatPhoneNumber(from);
      
      // Find the active monitoring record
      const monitoring = await WeeklyMonitoring.findOne({
        status: 'in_progress',
        completedAt: null
      }).sort({ smsSentAt: -1 });

      if (!monitoring) {
        return 'No active survey found. Please wait for the next weekly check-in.';
      }

      const response = message.trim().toLowerCase();
      let nextQuestion = null;
      let isValid = true;

      // If this is the first response, check for YES
      if (monitoring.currentQuestion === 'start') {
        if (response === 'yes') {
          nextQuestion = 'symptom';
        } else {
          isValid = false;
          return 'Please reply with YES to start the survey.';
        }
      } else {
        switch (monitoring.currentQuestion) {
          case 'symptom':
          case 'mood':
          case 'focus':
          case 'sleep':
          case 'appetite':
          case 'productivity':
            const rating = parseInt(response);
            if (rating >= 1 && rating <= 10) {
              monitoring[monitoring.currentQuestion] = rating;
              nextQuestion = monitoring.currentQuestion === 'productivity' ? 'adherence' : 
                Object.keys(MONITORING_QUESTIONS)[Object.keys(MONITORING_QUESTIONS).indexOf(monitoring.currentQuestion) + 1];
            } else {
              isValid = false;
            }
            break;

          case 'adherence':
            const validResponses = ['yes', 'most_days', 'some_days', 'rarely', 'na'];
            if (validResponses.includes(response)) {
              monitoring.adherence = response === 'na' ? 'not_applicable' : response;
              nextQuestion = 'sideEffects';
            } else {
              isValid = false;
            }
            break;

          case 'sideEffects':
            monitoring.sideEffects = message.trim();
            nextQuestion = 'concerns';
            break;

          case 'concerns':
            monitoring.concerns = message.trim();
            monitoring.completedAt = new Date();
            monitoring.status = 'completed';
            monitoring.responseTimeMinutes = Math.round(
              (monitoring.completedAt - monitoring.smsSentAt) / (1000 * 60)
            );
            nextQuestion = null;
            break;
        }
      }

      if (!isValid) {
        return `Invalid response. ${MONITORING_QUESTIONS[monitoring.currentQuestion]}`;
      }

      if (nextQuestion) {
        monitoring.currentQuestion = nextQuestion;
        await monitoring.save();
        
        // Send next question
        await sendSMS(formattedFrom, MONITORING_QUESTIONS[nextQuestion]);
        return null; // Don't send additional response
      } else {
        await monitoring.save();
        return 'Thank you for completing the weekly check-in! Your nurse will review your responses.';
      }

    } catch (error) {
      console.error('Error handling SMS response:', error);
      return 'Sorry, there was an error processing your response. Please try again.';
    }
  },

  // Send reminder for incomplete survey
  sendReminder: async (phone, monitoringId, reminderNumber) => {
    try {
      const formattedPhone = formatPhoneNumber(phone);
      
      const monitoring = await WeeklyMonitoring.findById(monitoringId);
      if (!monitoring || monitoring.status === 'completed') {
        return;
      }

      const reminderType = reminderNumber === 1 ? '24h' : '48h';
      
      let reminderMessage;
      if (reminderNumber === 1) {
        reminderMessage = `Reminder: We haven't received your response to our weekly check-in. ${MONITORING_QUESTIONS[monitoring.currentQuestion]}`;
      } else {
        reminderMessage = `Final reminder: Please complete your weekly check-in. ${MONITORING_QUESTIONS[monitoring.currentQuestion]}`;
      }

      try {
        const message = await sendSMS(formattedPhone, reminderMessage);
        console.log('Reminder sent:', {
          to: formattedPhone,
          messageId: message.sid,
          status: message.status
        });

        monitoring.remindersSent.push({
          sentAt: new Date(),
          type: reminderType
        });
        await monitoring.save();

      } catch (smsError) {
        console.error('SMS Reminder Error:', {
          code: smsError.code,
          message: smsError.message,
          status: smsError.status
        });
        monitoring.lastError = `SMS Reminder Error: ${smsError.message}`;
        await monitoring.save();
      }

    } catch (error) {
      console.error('Error sending reminder:', error);
    }
  },

  // For testing: get all messages sent to a number
  getTestMessages: (phone) => {
    if (!TEST_MODE) return null;
    return testModeSMS.get(formatPhoneNumber(phone)) || [];
  }
};

module.exports = twilioService; 