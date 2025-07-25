const mongoose = require('mongoose');

const AIAnalysisSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PatientProfile',
        required: true,
    },
    sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'NurseSession',
    },

    riskAssessment: {
        level: {
            type: String,
            enum: ['low', 'medium', 'high'],
            required: true,
        },
        score: {
            type: Number,
            required: true,
        },
        riskFactors: [String],
    },

    trendAnalysis: {
        metrics: {
            type: Object, // e.g., { mood: [7, 6, 5], sleep: [6, 5, 4] }
            default: {},
        },
        patternInsights: [String],
        concerningPatterns: [String],
        positivePatterns: [String],
    },

    sessionPreparation: {
        priorityDiscussionTopics: [String],
        suggestedQuestions: [String],
        recommendedActions: [String],
        escalationRecommendations: [String],
    },

    confidenceScore: Number, // optional if generated via GPT
    dataCompleteness: {
        percentage: Number,
        quality: {
            type: String,
            enum: ['Low', 'Medium', 'Good'],
            required: true,
        },
    },
    analysisSummary: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('AIAnalysis', AIAnalysisSchema);