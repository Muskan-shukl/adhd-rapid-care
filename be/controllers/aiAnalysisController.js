const AIAnalysis = require('../models/AIAnalysis');
const MonthlyAssessment = require('../models/MonthlyAssessment');
const NurseSession = require('../models/NurseSession');
const WeeklyMonitoring = require('../models/WeeklyMonitoring');
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // or hardcode for testing
});

function calculateAverage(arr) {
  return arr.reduce((sum, val) => sum + val, 0) / arr.length;
}

function adherenceScore(values) {
  let count = 0;
  values.forEach(v => {
    if (v === 'yes') count += 1;
    if (v === 'sometimes') count += 0.5;
  });
  return (count / values.length) * 100;
}

exports.runAIAnalysis = async function runAIAnalysis() {

  console.log('running ai analysis')

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago

  const monthlyAssessments = await MonthlyAssessment.find({
    aiAnalysisChecked: false,
    createdAt: { $gte: twoHoursAgo }
  });

  for (const monthlyAssessment of monthlyAssessments) {

    const weeklyData = await WeeklyMonitoring.find({ patientId: monthlyAssessment.patientId })
    .sort({ createdAt: -1 })
    .limit(4);

    if(weeklyData.length == 0) {
      console.log('not enough data to analyze')
      return;
    }

    try {

      const symptomScores = weeklyData.map(d => d.symptom);
      const moodScores = weeklyData.map(d => d.mood);
      const focusScores = weeklyData.map(d => d.focus);
      const sleepScores = weeklyData.map(d => d.sleep);
      const appetiteScores = weeklyData.map(d => d.appetite);
      const productivityScores = weeklyData.map(d => d.productivity);
      const adherenceRates = weeklyData.map(d => d.adherence);
      const sideEffectsText = weeklyData.map(d => d.sideEffects || "").join(" ");
      const concernsText = weeklyData.map(d => d.concerns || "").join(" ");
  
      // helper fns
      const calculateAverage = arr => arr.reduce((sum, val) => sum + val, 0) / arr.length;
      const adherenceScore = values => {
        let count = 0;
        values.forEach(v => {
          if (v === 'yes') count += 1;
          else if (v === 'most_days') count += 0.75;
          else if (v === 'some_days') count += 0.5;
          else if (v === 'rarely') count += 0.25;
        });
        return (count / values.length) * 100;
      };
  
      const avgSymptom = calculateAverage(symptomScores);
      const avgMood = calculateAverage(moodScores);
      const avgFocus = calculateAverage(focusScores);
      const avgSleep = calculateAverage(sleepScores);
      const avgAppetite = calculateAverage(appetiteScores);
      const avgProductivity = calculateAverage(productivityScores);
      const adherence = adherenceScore(adherenceRates);
  
      const riskFactors = [];
      let riskScore = 0;
  
      if (adherence < 80) {
        riskScore += 20;
        riskFactors.push("Low medication adherence (<80%)");
      }
      if (monthlyAssessment.sideEffectsSeverity > 5 || /dizzy|vomit|panic|nausea/i.test(sideEffectsText)) {
        riskScore += 15;
        riskFactors.push("Reported moderate to severe side effects");
      }
      if (monthlyAssessment.medicationEffectiveness < 5) {
        riskScore += 10;
        riskFactors.push("Low medication effectiveness");
      }
      if (avgMood < 5) {
        riskScore += 15;
        riskFactors.push("Consistently low mood");
      }
      if (avgSymptom < 5) {
        riskScore += 10;
        riskFactors.push("Poor symptom control");
      }
      if (avgSleep < 5) {
        riskScore += 10;
        riskFactors.push("Poor sleep quality");
      }
      if (avgProductivity < 5) {
        riskScore += 5;
        riskFactors.push("Low productivity");
      }
  
      let riskLevel = "low";
      if (riskScore > 70) riskLevel = "high";
      else if (riskScore > 30) riskLevel = "medium";
  
      const prompt = `
  You are an AI assistant helping nurses with ADHD patient review.
  
  Here is the patient’s weekly trend data:
  - Mood scores: ${moodScores}
  - Sleep scores: ${sleepScores}
  - Medication adherence: ${adherenceRates}
  - Side effects: ${sideEffectsText}
  
  And the monthly assessment:
  - Medication effectiveness: ${monthlyAssessment.medicationEffectiveness}
  - Side effects severity: ${monthlyAssessment.sideEffectsSeverity}
  
  Please generate:
  1. One-paragraph summary of patient’s condition
  2. Suggested nurse questions
  3. Recommended follow-ups
  4. Risk level (low/medium/high)
  5. Confidence score from 0 to 1
  6. Data completeness %
  
  Please analyze this patient data and reply ONLY in this format:
  
  {
    "analysisSummary": "...",
    "riskLevel": "...",
    "confidenceScore": 0.87,
    "dataCompleteness": 90,
    "suggestedQuestions": ["...", "..."],
    "recommendedActions": ["...", "..."]
  }
  
  `;
  
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
      });
  
  
      const rawText = response.choices[0].message.content;
  
      let aiResponse;
      try {
        aiResponse = JSON.parse(rawText); 
      } catch (err) {
        console.error("Failed to parse AI response:", err);
        return res.status(500).json({ message: "Invalid AI response format" });
      }
  
      const aiDoc = new AIAnalysis({
        patientId: monthlyAssessment.patientId,
        sessionId: monthlyAssessment.sessionId,
        riskAssessment: {
          level: riskLevel,
          score: riskScore,
          riskFactors: riskFactors,
        },
  
        trendAnalysis: {
          metrics: {
            symptom: avgSymptom,
            mood: avgMood,
            focus: avgFocus,
            sleep: avgSleep,
            appetite: avgAppetite,
            productivity: avgProductivity,
            adherence: adherence,
          },
          patternInsights: [],
          concerningPatterns: [],
          positivePatterns: [],
        },
  
        sessionPreparation: {
          priorityDiscussionTopics: riskFactors,
          suggestedQuestions: aiResponse.suggestedQuestions,
          recommendedActions: aiResponse.recommendedActions,
          escalationRecommendations: riskLevel === 'high' ? ["Flag to psychiatrist"] : [],
        },
  
        confidenceScore: aiResponse.confidenceScore,
        dataCompleteness: aiResponse.dataCompleteness,
        analysisSummary: aiResponse.analysisSummary,
      });
  
      const aiResult = await aiDoc.save();


      await NurseSession.findByIdAndUpdate(
        monthlyAssessment.sessionId,
        { aiReviewed: true },
        { new: true }
      );
      await MonthlyAssessment.findByIdAndUpdate(monthlyAssessment._id,
        { aiAnalysisChecked: true },
        { new: true }
      );
      console.log('aiResult', aiResult)
      return aiDoc;
    } catch (err) {
      console.error('AI analysis error:', err);
      res.status(500).json({
        success: false,
        message: 'Failed to analyze data',
        error: err.message
      });
    }

  } 
}; 