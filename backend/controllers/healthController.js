const HealthMetrics = require('../models/HealthMetrics');
const Prediction = require('../models/Prediction');
const axios = require('axios');
const { generateAIAnalysis } = require('../services/aiAnalysisService');

const calculateBMI = (weight, height) => {
  const h = height / 100;
  return parseFloat((weight / (h * h)).toFixed(1));
};

exports.submitAssessment = async (req, res) => {
  try {
    const {
      height, weight, bloodPressure, glucose, cholesterol,
      heartRate, sleepHours, exerciseFrequency, smoking,
      alcohol, waterIntake, stressLevel, age
    } = req.body;

    const bmi = calculateBMI(weight, height);

    // Save metrics
    const metrics = await HealthMetrics.create({
      userId: req.user._id,
      height, weight, bmi, bloodPressure, glucose,
      cholesterol, heartRate, sleepHours, exerciseFrequency,
      smoking, alcohol, waterIntake, stressLevel
    });

    // Step 1: Get ML predictions
    let mlResult;
    try {
      const mlResponse = await axios.post(
        `${process.env.ML_API_URL}/predict/all`,
        {
          height, weight, bmi, bloodPressure, glucose,
          cholesterol, heartRate, sleepHours, exerciseFrequency,
          smoking, alcohol, waterIntake, stressLevel,
          age: age || 30
        },
        { timeout: 10000 }
      );
      mlResult = mlResponse.data;
      console.log('✅ ML predictions received');
    } catch (mlError) {
      return res.status(503).json({
        message: '❌ ML service unavailable. Start Python ML service first.',
        hint: 'Run: python -m uvicorn main:app --reload --port 8000'
      });
    }

    // Step 2: Get Claude AI deep analysis
    console.log('🤖 Generating Claude AI analysis...');
    const aiAnalysis = await generateAIAnalysis(
      { height, weight, bmi, bloodPressure, glucose, cholesterol,
        heartRate, sleepHours, exerciseFrequency, smoking, alcohol,
        waterIntake, stressLevel, age },
      mlResult
    );

    // Step 3: Save everything to DB
    const prediction = await Prediction.create({
      userId:        req.user._id,
      diabetesRisk:  mlResult.diabetesRisk,
      diabetesScore: mlResult.diabetesScore,
      heartRisk:     mlResult.heartRisk,
      heartScore:    mlResult.heartScore,
      obesityRisk:   mlResult.obesityRisk,
      obesityScore:  mlResult.obesityScore,
      sleepRisk:     mlResult.sleepRisk,
      sleepScore:    mlResult.sleepScore,
      stressRisk:    mlResult.stressRisk,
      stressScore:   mlResult.stressScore,
      aiInsights:    mlResult.aiInsights,
      healthScore:   mlResult.healthScore,
      mlAnalysis:    mlResult.mlAnalysis,
      aiAnalysis:    aiAnalysis,
    });

    res.status(201).json({
      message:     '✅ Assessment complete — ML + AI analysis done',
      healthScore: mlResult.healthScore,
      bmi,
      predictions: {
        diabetesRisk:  mlResult.diabetesRisk,
        diabetesScore: mlResult.diabetesScore,
        heartRisk:     mlResult.heartRisk,
        heartScore:    mlResult.heartScore,
        obesityRisk:   mlResult.obesityRisk,
        obesityScore:  mlResult.obesityScore,
        sleepRisk:     mlResult.sleepRisk,
        sleepScore:    mlResult.sleepScore,
        stressRisk:    mlResult.stressRisk,
        stressScore:   mlResult.stressScore,
      },
      insights:    mlResult.aiInsights,
      aiAnalysis:  aiAnalysis,
      mlAnalysis:  mlResult.mlAnalysis
    });

  } catch (error) {
    res.status(500).json({ message: '❌ Server error', error: error.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const metrics = await HealthMetrics.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).limit(10);
    const predictions = await Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).limit(1);

    if (!metrics.length) {
      return res.status(200).json({
        message: 'No health data found',
        metrics: [], predictions: null
      });
    }

    res.status(200).json({
      message:           '✅ Dashboard data fetched',
      latestMetrics:     metrics[0],
      latestPredictions: predictions[0],
      metricsHistory:    metrics
    });
  } catch (error) {
    res.status(500).json({ message: '❌ Server error', error: error.message });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.status(200).json({ message: '✅ Reports fetched', reports });
  } catch (error) {
    res.status(500).json({ message: '❌ Server error', error: error.message });
  }
};