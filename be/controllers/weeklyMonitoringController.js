const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user');
const twilioService = require('../utils/twilioService');
const moment = require('moment-timezone');

// Set default timezone to Asia/Kolkata (IST) for India
const DEFAULT_TIMEZONE = 'Asia/Kolkata';

const weeklyMonitoringController = {
  // Start weekly monitoring for all eligible patients
  startWeeklyMonitoring: async (req, res) => {
    try {
      const { force } = req.query;
      
      // Get all active patient profiles with phone numbers
      const patientProfiles = await PatientProfile.find({
        subscription_status: "active",
        status: "active",
        phone: { $ne: null }
      }).populate('user');

      console.log('Found patient profiles with phone:', patientProfiles.length);
      
      const startedMonitoring = [];
      const existingMonitoring = [];
      const errors = [];

      for (const profile of patientProfiles) {
        try {
          console.log('Processing profile:', {
            profileId: profile._id,
            userId: profile.user?._id,
            phone: profile.phone,
            status: profile.subscription_status
          });

          // Check if patient already has monitoring for this week
          const weekStart = moment().tz(DEFAULT_TIMEZONE).startOf('week');
          const weekEnd = moment(weekStart).endOf('week');
          
          const existing = await WeeklyMonitoring.findOne({
            patientId: profile.user?._id,
            weekStartDate: {
              $gte: weekStart.toDate(),
              $lt: weekEnd.toDate()
            }
          });

          if (existing && !force) {
            console.log('Monitoring exists for patient:', {
              userId: profile.user?._id,
              monitoringId: existing._id,
              createdAt: existing.createdAt
            });
            existingMonitoring.push({
              patientId: profile.user?._id,
              monitoringId: existing._id,
              phone: profile.phone,
              createdAt: existing.createdAt
            });
            continue;
          }

          const monitoring = await twilioService.startWeeklyMonitoring(profile.user?._id, profile.phone);
          startedMonitoring.push({
            patientId: profile.user?._id,
            monitoringId: monitoring._id,
            phone: profile.phone,
            createdAt: monitoring.createdAt
          });
        } catch (error) {
          console.error('Error processing patient:', profile.user?._id, error);
          errors.push({
            patientId: profile.user?._id,
            error: error.message
          });
        }
      }

      res.json({
        success: true,
        started: startedMonitoring,
        existing: existingMonitoring,
        errors: errors.filter(e => e.error !== "Patient not found or phone number missing")
      });
    } catch (error) {
      console.error('Error starting weekly monitoring:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // Get monitoring records for a specific patient
  getPatientMonitoring: async (req, res) => {
    try {
      const { patientId } = req.params;
      
      // Check if user has access to this patient's data
      if (req.user.role === 'patient' && req.user._id.toString() !== patientId) {
        return res.status(403).json({
          success: false,
          error: 'Not authorized to access this patient\'s data'
        });
      }

      const monitoring = await WeeklyMonitoring.find({ patientId })
        .sort({ weekStartDate: -1 })
        .limit(10); // Get last 10 records

      res.json({
        success: true,
        data: monitoring
      });
    } catch (error) {
      console.error('Error getting patient monitoring:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // Get all monitoring records
  getAllMonitoring: async (req, res) => {
    try {
      const { page = 1, limit = 10, status } = req.query;
      
      const query = {};
      if (status) {
        query.status = status;
      }

      const monitoring = await WeeklyMonitoring.find(query)
        .populate('patientId', 'name email phone')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);

      const total = await WeeklyMonitoring.countDocuments(query);

      res.json({
        success: true,
        data: monitoring,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit)
      });
    } catch (error) {
      console.error('Error getting all monitoring:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // Handle incoming SMS webhook from Twilio
  handleSmsWebhook: async (req, res) => {
    try {
      const { From, Body } = req.body;
      
      const response = await twilioService.handleResponse(From, Body);
      
      // Send response back through Twilio
      res.type('text/xml');
      res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${response}</Message></Response>`);
    } catch (error) {
      console.error('Error handling SMS webhook:', error);
      res.status(500).send('Error processing SMS');
    }
  },

  // Send reminders for incomplete surveys
  sendReminders: async (req, res) => {
    try {
      const now = moment().tz(DEFAULT_TIMEZONE);
      
      // Find incomplete surveys
      const incompleteSurveys = await WeeklyMonitoring.find({
        completedAt: null,
        smsSentAt: {
          $lt: now.subtract(24, 'hours').toDate()
        }
      }).populate('patientId');

      const results = {
        processed: 0,
        errors: []
      };

      for (const survey of incompleteSurveys) {
        try {
          const hoursSinceStart = moment().diff(survey.smsSentAt, 'hours');
          
          if (hoursSinceStart >= 24 && hoursSinceStart < 48) {
            await twilioService.sendReminder(survey.patientId.phone, survey._id, 1);
          }
          else if (hoursSinceStart >= 48 && hoursSinceStart < 72) {
            await twilioService.sendReminder(survey.patientId.phone, survey._id, 2);
          }
          else if (hoursSinceStart >= 72 && !survey.flaggedForNurse) {
            survey.flaggedForNurse = true;
            survey.status = 'incomplete';
            await survey.save();
          }

          results.processed++;
        } catch (error) {
          results.errors.push({
            surveyId: survey._id,
            error: error.message
          });
        }
      }

      res.json({
        success: true,
        results
      });
    } catch (error) {
      console.error('Error sending reminders:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // Update monitoring status
  updateMonitoring: async (req, res) => {
    try {
      const { monitoringId } = req.params;
      const { status, flaggedForNurse } = req.body;

      const monitoring = await WeeklyMonitoring.findById(monitoringId);
      if (!monitoring) {
        return res.status(404).json({
          success: false,
          error: 'Monitoring record not found'
        });
      }

      if (status) monitoring.status = status;
      if (typeof flaggedForNurse === 'boolean') monitoring.flaggedForNurse = flaggedForNurse;

      await monitoring.save();

      res.json({
        success: true,
        data: monitoring
      });
    } catch (error) {
      console.error('Error updating monitoring:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  },

  // Get monitoring analytics
  getAnalytics: async (req, res) => {
    try {
      const { startDate, endDate, patientId } = req.query;
      
      const query = {};
      if (startDate && endDate) {
        query.weekStartDate = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }
      if (patientId) {
        query.patientId = patientId;
      }

      const monitorings = await WeeklyMonitoring.find(query);

      // Calculate analytics
      const analytics = {
        total: monitorings.length,
        completed: monitorings.filter(m => m.status === 'completed').length,
        incomplete: monitorings.filter(m => m.status === 'incomplete').length,
        pending: monitorings.filter(m => m.status === 'pending').length,
        flagged: monitorings.filter(m => m.flaggedForNurse).length,
        averageResponseTime: 0,
        completionRate: 0,
        symptomTrends: {
          symptom: calculateAverage(monitorings, 'symptom'),
          mood: calculateAverage(monitorings, 'mood'),
          focus: calculateAverage(monitorings, 'focus'),
          sleep: calculateAverage(monitorings, 'sleep'),
          appetite: calculateAverage(monitorings, 'appetite'),
          productivity: calculateAverage(monitorings, 'productivity')
        },
        adherenceTrends: calculateAdherenceTrends(monitorings)
      };

      // Calculate average response time and completion rate
      const completedMonitorings = monitorings.filter(m => m.completedAt);
      if (completedMonitorings.length > 0) {
        analytics.averageResponseTime = completedMonitorings.reduce((acc, m) => 
          acc + m.responseTimeMinutes, 0) / completedMonitorings.length;
        analytics.completionRate = (completedMonitorings.length / monitorings.length) * 100;
      }

      res.json({
        success: true,
        data: analytics
      });
    } catch (error) {
      console.error('Error getting analytics:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
};

// Helper function to calculate average for numeric fields
function calculateAverage(monitorings, field) {
  const validValues = monitorings
    .map(m => m[field])
    .filter(val => typeof val === 'number');
  
  return validValues.length > 0
    ? validValues.reduce((acc, val) => acc + val, 0) / validValues.length
    : 0;
}

// Helper function to calculate adherence trends
function calculateAdherenceTrends(monitorings) {
  const adherenceCounts = {
    yes: 0,
    most_days: 0,
    some_days: 0,
    rarely: 0,
    not_applicable: 0
  };

  monitorings.forEach(m => {
    if (m.adherence) {
      adherenceCounts[m.adherence]++;
    }
  });

  return adherenceCounts;
}

module.exports = weeklyMonitoringController; 