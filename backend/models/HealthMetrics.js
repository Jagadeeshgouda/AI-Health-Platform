const mongoose = require('mongoose');

const healthMetricsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  height: { type: Number, required: true },
  weight: { type: Number, required: true },
  bmi: { type: Number },
  bloodPressure: { type: Number },
  glucose: { type: Number },
  cholesterol: { type: Number },
  heartRate: { type: Number },
  sleepHours: { type: Number },
  exerciseFrequency: { type: Number },
  smoking: { type: Boolean, default: false },
  alcohol: { type: Boolean, default: false },
  waterIntake: { type: Number },
  stressLevel: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('HealthMetrics', healthMetricsSchema);