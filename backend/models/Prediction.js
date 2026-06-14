const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
  userId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  diabetesRisk:  { type: String },
  diabetesScore: { type: Number },
  heartRisk:     { type: String },
  heartScore:    { type: Number },
  obesityRisk:   { type: String },
  obesityScore:  { type: Number },
  sleepRisk:     { type: String },
  sleepScore:    { type: Number },
  stressRisk:    { type: String },
  stressScore:   { type: Number },
  aiInsights:    [{ type: String }],
  healthScore:   { type: Number },
  mlAnalysis:    { type: Object },
  aiAnalysis:    { type: Object },  // ← Claude AI deep analysis
}, { timestamps: true });

module.exports = mongoose.model('Prediction', predictionSchema);