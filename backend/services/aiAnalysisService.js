const { Ollama } = require('ollama');

const ollama = new Ollama({ host: 'http://localhost:11434' });

const generateAIAnalysis = async (metrics, mlPredictions) => {
  try {
    console.log('🤖 Generating Ollama AI analysis...');

    const prompt = `You are an expert medical AI assistant. Analyze this patient's health data and provide detailed insights.

PATIENT HEALTH METRICS:
- Age: ${metrics.age || 30}
- BMI: ${metrics.bmi} (Height: ${metrics.height}cm, Weight: ${metrics.weight}kg)
- Blood Pressure: ${metrics.bloodPressure} mmHg
- Glucose Level: ${metrics.glucose} mg/dL
- Cholesterol: ${metrics.cholesterol} mg/dL
- Heart Rate: ${metrics.heartRate} bpm
- Sleep Hours: ${metrics.sleepHours} hours/night
- Exercise Frequency: ${metrics.exerciseFrequency} days/week
- Water Intake: ${metrics.waterIntake} glasses/day
- Stress Level: ${metrics.stressLevel}/10
- Smoking: ${metrics.smoking ? 'Yes' : 'No'}
- Alcohol: ${metrics.alcohol ? 'Yes' : 'No'}

ML MODEL PREDICTIONS:
- Diabetes Risk: ${mlPredictions.diabetesRisk} (${mlPredictions.diabetesScore}%)
- Heart Disease Risk: ${mlPredictions.heartRisk} (${mlPredictions.heartScore}%)
- Obesity Risk: ${mlPredictions.obesityRisk} (${mlPredictions.obesityScore}%)
- Sleep Disorder Risk: ${mlPredictions.sleepRisk} (${mlPredictions.sleepScore}%)
- Stress Risk: ${mlPredictions.stressRisk} (${mlPredictions.stressScore}%)
- Overall Health Score: ${mlPredictions.healthScore}/100

Respond ONLY with this exact JSON format, no other text:
{
  "overallAnalysis": "2-3 sentence plain language summary of this patient health",
  "criticalAlerts": ["urgent concern 1 if any", "urgent concern 2 if any"],
  "riskExplanations": {
    "diabetes": "explain diabetes score for this specific patient",
    "heart": "explain heart risk for this specific patient",
    "obesity": "explain obesity risk for this specific patient",
    "sleep": "explain sleep risk for this specific patient",
    "stress": "explain stress risk for this specific patient"
  },
  "actionPlan": [
    {
      "priority": "HIGH",
      "action": "specific action for this patient",
      "reason": "why this action",
      "timeline": "when to do this"
    }
  ],
  "dietRecommendations": ["specific food item 1", "specific food item 2"],
  "exerciseRecommendations": ["specific exercise 1", "specific exercise 2"],
  "doctorSpecialists": ["specialist type based on risks"],
  "emergencyWarnings": ["warning sign to watch for"],
  "positivePoints": ["something patient is doing well"],
  "nextAssessmentIn": "7"
}`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.3 }
    });

    const text = response.message.content;
    console.log('✅ Ollama response received');

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in response');

    const analysis = JSON.parse(jsonMatch[0]);
    console.log('✅ AI analysis parsed successfully');
    return analysis;

  } catch (error) {
    console.error('❌ Ollama AI error:', error.message);
    // Return basic analysis if Ollama fails
    return {
      overallAnalysis: `Health score ${mlPredictions.healthScore}/100. Key risks: ${
        [mlPredictions.diabetesRisk==='High'?'Diabetes':null,
         mlPredictions.heartRisk==='High'?'Heart':null]
        .filter(Boolean).join(', ') || 'None critical'}.`,
      criticalAlerts: [],
      riskExplanations: {
        diabetes: `Diabetes risk is ${mlPredictions.diabetesRisk} at ${mlPredictions.diabetesScore}%.`,
        heart:    `Heart risk is ${mlPredictions.heartRisk} at ${mlPredictions.heartScore}%.`,
        obesity:  `Obesity risk is ${mlPredictions.obesityRisk} at ${mlPredictions.obesityScore}%.`,
        sleep:    `Sleep risk is ${mlPredictions.sleepRisk} at ${mlPredictions.sleepScore}%.`,
        stress:   `Stress risk is ${mlPredictions.stressRisk} at ${mlPredictions.stressScore}%.`,
      },
      actionPlan: [{ priority:'HIGH', action:'Consult a doctor', reason:'Based on risk levels', timeline:'This week' }],
      dietRecommendations: ['Eat more vegetables', 'Reduce sugar intake', 'Drink 8 glasses of water'],
      exerciseRecommendations: ['Walk 30 mins daily', 'Light stretching morning'],
      doctorSpecialists: ['General Physician'],
      emergencyWarnings: ['Chest pain', 'Severe headache'],
      positivePoints: ['You completed a health assessment'],
      nextAssessmentIn: '7'
    };
  }
};

module.exports = { generateAIAnalysis };