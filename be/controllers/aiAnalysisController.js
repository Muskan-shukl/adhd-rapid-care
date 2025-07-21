const AIAnalysis = require('../models/AIAnalysis');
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

async function runAIAnalysis(req, res) {

  const weeklyData = [
    { weekStartDate: '2025-06-17', symptom: 8, mood: 7, focus: 6, sleep: 5, adherence: 'yes', productivity: 8, sideEffects: 'none', concerns: 'none', appetite: 8 },
    { weekStartDate: '2025-06-24', symptom: 6, mood: 5, focus: 5, sleep: 4, adherence: 'no', productivity: 6, sideEffects: 'headache', concerns: 'none', appetite: 6 },
    { weekStartDate: '2025-07-01', symptom: 5, mood: 4, focus: 4, sleep: 3, adherence: 'sometimes', productivity: 7, sideEffects: 'none', concerns: 'none', appetite: 7 },
    { weekStartDate: '2025-07-08', symptom: 4, mood: 3, focus: 3, sleep: 2, adherence: 'no', productivity: 5, sideEffects: 'none', concerns: 'none', appetite: 5 },
  ];

  const monthlyAssessment = {
    symptom: 4,
    mood: 3,
    stress: 7,
    sideEffectsSeverity: 6,
    missedDoses: 4,
    medEffectiveness: 3,
  };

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
    if (monthlyAssessment.medEffectiveness < 5) {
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
- Medication effectiveness: ${monthlyAssessment.medEffectiveness}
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

    console.log("response", response.choices[0].message.content);

    const rawText = response.choices[0].message.content;

    let aiResponse;
    try {
      aiResponse = JSON.parse(rawText); 
    } catch (err) {
      console.error("Failed to parse AI response:", err);
      return res.status(500).json({ message: "Invalid AI response format" });
    }

    const aiDoc = new AIAnalysis({
      patientId: "6854f962c77c0fd5b80db11a",
      sessionId: "6877a401084510385d97cf17",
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
          adherence: adherenceRates,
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

    await aiDoc.save();

    return aiDoc;
  } catch (err) {
    console.error('AI analysis error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze data',
      error: err.message
    });
  }
}; 