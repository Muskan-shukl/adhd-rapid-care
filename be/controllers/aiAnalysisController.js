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

function detectPatterns(values, label) {
  const insights = [];
  const concerns = [];
  const positives = [];

  // Trend
  const first = values[0];
  const last = values[values.length - 1];
  const delta = last - first;

  // Insight
  if (delta > 2) {
    positives.push(`${label} has improved by ${delta} points`);
  } else if (delta < -2) {
    concerns.push(`${label} has worsened by ${Math.abs(delta)} points`);
  } else {
    insights.push(`${label} is stable`);
  }

  // Consistent low
  if (values.every(v => v < 5)) {
    concerns.push(`${label} has been consistently low`);
  }

  // Consistent high
  if (values.every(v => v >= 7)) {
    positives.push(`${label} has been consistently high`);
  }

  return { insights, concerns, positives };
}

exports.runAIAnalysis = async function runAIAnalysis() {

  console.log('running ai analysis')

  const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago

  const monthlyAssessments = await MonthlyAssessment.find({
    aiAnalysisChecked: false,
    createdAt: { $gte: twoHoursAgo }
  });

  console.log('monthlyAssessments', monthlyAssessments.length)

  for (const monthlyAssessment of monthlyAssessments) {

    const weeklyData = await WeeklyMonitoring.find({ patientId: monthlyAssessment.patientId })
      .sort({ createdAt: -1 })
      .limit(4);

    console.log('weeklyData', weeklyData.length)

    if (weeklyData.length == 0) {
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

      const symptomTrends = detectPatterns(symptomScores, 'Symptom management');
      const moodTrends = detectPatterns(moodScores, 'Mood');
      const focusTrends = detectPatterns(focusScores, 'Focus');
      const sleepTrends = detectPatterns(sleepScores, 'Sleep');
      const appetiteTrends = detectPatterns(appetiteScores, 'Appetite');
      const productivityTrends = detectPatterns(productivityScores, 'Productivity');

      const patternInsights = [
        ...symptomTrends.insights,
        ...moodTrends.insights,
        ...focusTrends.insights,
        ...sleepTrends.insights,
        ...appetiteTrends.insights,
        ...productivityTrends.insights,
      ];

      const concerningPatterns = [
        ...symptomTrends.concerns,
        ...moodTrends.concerns,
        ...focusTrends.concerns,
        ...sleepTrends.concerns,
        ...appetiteTrends.concerns,
        ...productivityTrends.concerns,
      ];

      const positivePatterns = [
        ...symptomTrends.positives,
        ...moodTrends.positives,
        ...focusTrends.positives,
        ...sleepTrends.positives,
        ...appetiteTrends.positives,
        ...productivityTrends.positives,
      ];


      // helper fns
      const calculateAverage = arr => arr.reduce((sum, val) => sum + val, 0) / arr.length;
      const avgSymptom = calculateAverage(symptomScores);
      const avgMood = calculateAverage(moodScores);
      const avgFocus = calculateAverage(focusScores);
      const avgSleep = calculateAverage(sleepScores);
      const avgAppetite = calculateAverage(appetiteScores);
      const avgProductivity = calculateAverage(productivityScores);

      const riskFactors = [];
      let riskScore = 0;

      if (monthlyAssessment.sideEffectsSeverity > 5) {
        riskScore += 15;
        riskFactors.push("Experiencing moderate to severe side effects");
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
        riskFactors.push("ADHD symptoms need better management");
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
      You are a clinical AI assistant helping Australian nurses assess ADHD patient progress.

      Your task is to generate a professional, accurate, and clearly written summary, suitable for healthcare use in Australia.

      Please follow these important guidelines:
      - Use complete, grammatically correct sentences.
      - Avoid vague or clinical shorthand (e.g., do not use "reported..." or "poor adherence").
      - Use plain, empathetic, and clinician-appropriate English.
      - Replace phrases like:
        - "Reported moderate to severe side effects" → "Experiencing moderate to severe side effects"
        - "Poor symptom control" → "ADHD symptoms need better management"
      
      ---

      Here is the patient’s weekly trend data:
      - Mood scores: ${moodScores}
      - Sleep scores: ${sleepScores}
      - Productivity scores: ${productivityScores}
      - Appetite scores: ${appetiteScores}
      - Symptom scores: ${symptomScores}
      - Focus scores: ${focusScores}
      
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
  7. Data completeness quality (Low/Medium/Good)
      
      Please analyze this patient data and return ONLY a JSON object in the following format:
      
      {
        "analysisSummary": "...",
        "riskLevel": "low | medium | high",
        "confidenceScore": 0.87,
        "dataCompleteness": {
          "percentage": 90,
          "quality": "Good"
        },
        "suggestedQuestions": ["...", "..."],
        "recommendedActions": ["...", "..."]
      }
      `;
      
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
      });


      const rawText = response.choices[0].message.content;
      console.log('ai response', rawText)

      let aiResponse;
      try {
        aiResponse = JSON.parse(rawText);
      } catch (err) {
          console.error("Failed to parse AI response:", err);
          return "error";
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
            symptom: symptomScores,
            mood: moodScores,
            focus: focusScores,
            sleep: sleepScores,
            appetite: appetiteScores,
            productivity: productivityScores,
          },
          patternInsights,
          concerningPatterns,
          positivePatterns,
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
      return err;
    }

  }
}; 