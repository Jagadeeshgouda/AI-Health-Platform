const mongoose = require('mongoose');

const healthGoalSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  category:    { type: String, enum: ['weight','sleep','exercise','water','stress','glucose','bp','custom'] },
  targetValue: { type: Number },
  currentValue:{ type: Number },
  unit:        { type: String },
  deadline:    { type: Date },
  status:      { type: String, enum: ['active','completed','failed'], default: 'active' },
  progress:    { type: Number, default: 0 },
  streak:      { type: Number, default: 0 },
  aiSuggested: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('HealthGoal', healthGoalSchema);