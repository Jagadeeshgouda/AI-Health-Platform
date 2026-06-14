const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');
const { Ollama } = require('ollama');

const { submitAssessment, getDashboard, getReports } = require('../controllers/healthController');
const { protect } = require('../middleware/authMiddleware');

// Models
const User = require('../models/users');
const Prediction = require('../models/Prediction');
const HealthGoal = require('../models/HealthGoal');
const HealthMetrics = require('../models/HealthMetrics');

// Initialize Ollama
const ollama = new Ollama({ host: 'http://localhost:11434' });

router.post('/assessment', protect, submitAssessment);
router.get('/dashboard', protect, getDashboard);
router.get('/reports', protect, getReports);

// Send health report email
router.post('/send-report', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    if (!prediction) {
      return res.status(400).json({ message: 'No health data found. Submit an assessment first.' });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const insightsList = prediction.aiInsights
      ?.map(i => `<li style="margin-bottom:6px">${i}</li>`).join('') || '<li>No insights yet</li>';

    const riskBadge = (v) => {
      const bg = v==='High'?'#fee2e2':v==='Moderate'?'#fef3c7':'#d1fae5';
      const color = v==='High'?'#991b1b':v==='Moderate'?'#92400e':'#065f46';
      return `<span style="background:${bg};color:${color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600">${v||'Low'}</span>`;
    };

    const html = `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#fff">
        <div style="background:#0f172a;padding:24px;border-radius:12px 12px 0 0">
          <h1 style="color:#38bdf8;margin:0;font-size:22px">AIHP Health Report</h1>
          <p style="color:#94a3b8;margin:6px 0 0;font-size:13px">AI Health Intelligence Platform</p>
        </div>

        <div style="padding:24px;border:1px solid #e2e8f0;border-top:none">
          <p style="color:#1e293b;font-size:15px">Hello <strong>${user.name}</strong>,</p>
          <p style="color:#475569;font-size:13px">Here is your latest AI-generated health report.</p>

          <div style="background:#f0fdf4;border-radius:12px;padding:20px;margin:16px 0;text-align:center">
            <div style="font-size:13px;color:#64748b;margin-bottom:4px">OVERALL HEALTH SCORE</div>
            <div style="font-size:48px;font-weight:700;color:#10b981">${prediction.healthScore}</div>
            <div style="font-size:13px;color:#64748b">out of 100</div>
          </div>

          <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:16px 0">
            <h2 style="color:#1e293b;font-size:15px;margin:0 0 14px">Disease Risk Predictions</h2>
            <table style="width:100%;border-collapse:collapse;font-size:13px">
              <tr style="border-bottom:1px solid #e2e8f0">
                <td style="padding:8px 0;color:#475569">Diabetes Risk</td>
                <td style="padding:8px 0;text-align:right">${riskBadge(prediction.diabetesRisk)}</td>
              </tr>
              <tr style="border-bottom:1px solid #e2e8f0">
                <td style="padding:8px 0;color:#475569">Heart Disease Risk</td>
                <td style="padding:8px 0;text-align:right">${riskBadge(prediction.heartRisk)}</td>
              </tr>
              <tr style="border-bottom:1px solid #e2e8f0">
                <td style="padding:8px 0;color:#475569">Obesity Risk</td>
                <td style="padding:8px 0;text-align:right">${riskBadge(prediction.obesityRisk)}</td>
              </tr>
              <tr style="border-bottom:1px solid #e2e8f0">
                <td style="padding:8px 0;color:#475569">Sleep Disorder Risk</td>
                <td style="padding:8px 0;text-align:right">${riskBadge(prediction.sleepRisk)}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#475569">Stress Risk</td>
                <td style="padding:8px 0;text-align:right">${riskBadge(prediction.stressRisk)}</td>
              </tr>
            </table>
          </div>

          <div style="background:#f8fafc;border-radius:12px;padding:20px;margin:16px 0">
            <h2 style="color:#1e293b;font-size:15px;margin:0 0 12px">AI Recommendations</h2>
            <ul style="color:#475569;font-size:13px;line-height:1.8;margin:0;padding-left:20px">
              ${insightsList}
            </ul>
          </div>

          <div style="border-top:1px solid #e2e8f0;padding-top:16px;margin-top:16px">
            <p style="color:#94a3b8;font-size:11px;margin:0">
              Generated by AIHP — AI Health Intelligence Platform.<br/>
              Report date: ${new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}<br/>
              ⚠️ This is not medical advice. Please consult a qualified doctor.
            </p>
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"AIHP Health Platform" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `Your Health Report — Score: ${prediction.healthScore}/100`,
      html
    });

    res.json({ message: `Health report sent to ${user.email}` });

  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ message: 'Failed to send email: ' + error.message });
  }
});

router.post('/emergency-treatment', protect, async (req, res) => {
  try {
    const { predictions } = req.body;

    const highRisks = Object.entries(predictions)
      .filter(([k,v]) => k.endsWith('Risk') && v === 'High')
      .map(([k]) => k.replace('Risk',''));

    const moderateRisks = Object.entries(predictions)
      .filter(([k,v]) => k.endsWith('Risk') && v === 'Moderate')
      .map(([k]) => k.replace('Risk',''));

    const prompt = `You are a medical AI assistant in India. A patient has these health risks:
High Risk: ${highRisks.join(', ') || 'None'}
Moderate Risk: ${moderateRisks.join(', ') || 'None'}
Health Score: ${predictions.healthScore}/100

Generate a detailed emergency home treatment guide for this specific patient.
Return ONLY this exact JSON, no other text:
{
  "summary": "2 sentence overview of patient situation and priority actions",
  "emergencies": [
    {
      "symptom": "specific emergency symptom name related to their risks",
      "steps": ["step 1", "step 2", "step 3", "step 4", "step 5"],
      "medicine": "specific medicine name and dosage available in India",
      "warning": "important warning"
    }
  ],
  "homeRemedies": [
    "specific home remedy 1 for their condition",
    "specific home remedy 2",
    "specific home remedy 3",
    "specific home remedy 4",
    "specific home remedy 5",
    "specific home remedy 6"
  ],
  "otcMedicines": [
    {
      "name": "medicine name available in Indian pharmacies",
      "use": "what it helps with",
      "caution": "Safe OTC / Only with prescription"
    }
  ],
  "foodsToAvoid": ["food 1", "food 2", "food 3", "food 4", "food 5"],
  "goToHospitalIf": [
    "specific symptom 1 that requires immediate hospital visit",
    "specific symptom 2",
    "specific symptom 3"
  ]
}

Be specific to their exact risks. Include Indian brand medicines available OTC.
Return ONLY valid JSON.`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.2 }
    });

    const text = response.message.content;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');

    const treatment = JSON.parse(jsonMatch[0]);
    res.json({ treatment });

  } catch (error) {
    console.error('Emergency treatment AI error:', error.message);
    res.status(500).json({ message: 'AI service error', error: error.message });
  }
});

// ── Get all goals ───────────────────────────────────────────────
router.get('/goals', protect, async (req, res) => {
  try {
    const goals = await HealthGoal.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ goals });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

// ── Create goal ─────────────────────────────────────────────────
router.post('/goals', protect, async (req, res) => {
  try {
    const goal = await HealthGoal.create({
      userId: req.user._id,
      ...req.body
    });
    res.json({ goal });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

// ── Update goal progress ────────────────────────────────────────
router.put('/goals/:id', protect, async (req, res) => {
  try {
    const goal = await HealthGoal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { ...req.body },
      { new: true }
    );
    res.json({ goal });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

// ── Delete goal ─────────────────────────────────────────────────
router.delete('/goals/:id', protect, async (req, res) => {
  try {
    await HealthGoal.findOneAndDelete({
      _id: req.params.id, userId: req.user._id
    });
    res.json({ message: 'Goal deleted' });
  } catch(e) { res.status(500).json({ message: e.message }); }
});

// ── AI Suggest Goals ────────────────────────────────────────────
router.post('/goals/ai-suggest', protect, async (req, res) => {
  try {
    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });
    const metrics = await HealthMetrics.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    if (!prediction || !metrics) {
      return res.status(400).json({ message: 'Submit assessment first' });
    }

    const prompt = `Based on this patient health data, suggest 5 specific health goals.
Metrics: BMI ${metrics.bmi}, Glucose ${metrics.glucose}, Sleep ${metrics.sleepHours}h,
Exercise ${metrics.exerciseFrequency}x/week, Water ${metrics.waterIntake} glasses,
Stress ${metrics.stressLevel}/10, BP ${metrics.bloodPressure}
Risks: Diabetes ${prediction.diabetesRisk}, Heart ${prediction.heartRisk},
Obesity ${prediction.obesityRisk}, Sleep ${prediction.sleepRisk}

Return ONLY this JSON:
[
  {
    "title": "specific goal title",
    "category": "weight|sleep|exercise|water|stress|glucose|bp|custom",
    "targetValue": 0,
    "currentValue": 0,
    "unit": "kg|hours|days|glasses|score|mg/dL|mmHg",
    "deadline": "30|60|90",
    "reason": "why this goal for this patient"
  }
]`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.3 }
    });

    const text = response.message.content;
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('No JSON');
    const suggestions = JSON.parse(jsonMatch[0]);
    res.json({ suggestions });
  } catch(e) {
    res.status(500).json({ message: e.message });
  }
});

// ── AI Daily Prediction (no manual entry needed) ────────────────
router.post('/ai-daily-predict', protect, async (req, res) => {
  try {
    const history = await HealthMetrics.find({ userId: req.user._id })
      .sort({ createdAt: -1 }).limit(7);
    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    if (!history.length) {
      return res.status(400).json({ message: 'No health data found' });
    }

    const prompt = `You are a health AI. Analyze this patient health data and return a JSON response.

Health data (${history.length} records):
BMI: ${history[0].bmi}, Glucose: ${history[0].glucose}, BP: ${history[0].bloodPressure}
Sleep: ${history[0].sleepHours}h, Exercise: ${history[0].exerciseFrequency}x/week
Stress: ${history[0].stressLevel}/10, Water: ${history[0].waterIntake} glasses
Current Health Score: ${prediction?.healthScore || 75}/100
Risks - Diabetes: ${prediction?.diabetesRisk}, Heart: ${prediction?.heartRisk}

Return this JSON object (nothing else, no markdown, no explanation):
{"trend":"improving","trendSummary":"short 2 sentence analysis","predictedScoreNextWeek":78,"predictedScoreNextMonth":82,"fastestChangingMetric":"glucose","fastestChangingDirection":"improving","prediction7Days":"short prediction","prediction30Days":"short prediction","urgentAction":"most important action","positiveChanges":["thing 1"],"negativeChanges":["thing 2"],"weeklyInsight":"key insight"}`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.1, num_predict: 500 }
    });

    const text = response.message.content.trim();
    console.log('Ollama raw response:', text);

    // Try multiple JSON extraction methods
    let analysis = null;

    // Method 1: Direct parse
    try { analysis = JSON.parse(text); } catch {}

    // Method 2: Extract JSON object
    if (!analysis) {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) {
        try { analysis = JSON.parse(match[0]); } catch {}
      }
    }

    // Method 3: Clean and parse
    if (!analysis) {
      const cleaned = text
        .replace(/```json/g, '').replace(/```/g, '')
        .replace(/[\x00-\x1F\x7F]/g, ' ').trim();
      const match2 = cleaned.match(/\{[\s\S]*\}/);
      if (match2) {
        try { analysis = JSON.parse(match2[0]); } catch {}
      }
    }

    // Method 4: Fallback with smart defaults based on actual data
    if (!analysis) {
      console.log('Using fallback analysis');
      const score = prediction?.healthScore || 75;
      const trend = score >= 75 ? 'improving' : score >= 60 ? 'stable' : 'declining';
      analysis = {
        trend,
        trendSummary: `Your health score of ${score}/100 indicates a ${trend} trend. Focus on the areas with highest risk scores for best improvement.`,
        predictedScoreNextWeek:  Math.min(100, score + (trend==='improving'?3:trend==='declining'?-3:1)),
        predictedScoreNextMonth: Math.min(100, score + (trend==='improving'?8:trend==='declining'?-8:2)),
        fastestChangingMetric: prediction?.diabetesRisk==='High'?'glucose':prediction?.heartRisk==='High'?'bloodPressure':'bmi',
        fastestChangingDirection: trend==='improving'?'improving':'worsening',
        prediction7Days: `If you maintain current habits, your health score will reach approximately ${Math.min(100,score+3)} in 7 days.`,
        prediction30Days: `With consistent effort on recommendations, you could reach ${Math.min(100,score+8)} in 30 days.`,
        urgentAction: prediction?.diabetesRisk==='High'?'Reduce glucose intake and exercise daily':prediction?.heartRisk==='High'?'Consult cardiologist and reduce sodium':'Maintain current healthy habits',
        positiveChanges: ['Completing health assessments regularly'],
        negativeChanges: prediction?.diabetesRisk==='High'?['High diabetes risk needs attention']:['Monitor stress levels'],
        weeklyInsight: `Your ${prediction?.diabetesRisk==='High'?'diabetes':'health'} risk is the primary area to focus on this week.`
      };
    }

    res.json({ analysis, recordsAnalyzed: history.length });

  } catch(e) {
    console.error('AI predict error:', e.message);
    res.status(500).json({ message: e.message });
  }
});

// ── Health Chat ─────────────────────────────────────────────────
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, healthContext } = req.body;

    const prompt = `You are a friendly AI health assistant. Answer this health question using the patient's data.

Patient Health Context:
- Health Score: ${healthContext?.preds?.healthScore}/100
- Diabetes Risk: ${healthContext?.preds?.diabetesRisk} (${healthContext?.preds?.diabetesScore}%)
- Heart Risk: ${healthContext?.preds?.heartRisk} (${healthContext?.preds?.heartScore}%)
- BMI: ${healthContext?.latest?.bmi}
- Glucose: ${healthContext?.latest?.glucose} mg/dL
- Blood Pressure: ${healthContext?.latest?.bloodPressure} mmHg
- Sleep: ${healthContext?.latest?.sleepHours} hours
- Stress: ${healthContext?.latest?.stressLevel}/10

Patient Question: ${message}

Answer in 2-3 sentences maximum. Be specific to their data. Be friendly and helpful.`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.4 }
    });

    res.json({ reply: response.message.content });
  } catch(e) {
    res.status(500).json({ message: 'Chat failed', error: e.message });
  }
});

// ── PDF Report ──────────────────────────────────────────────────
router.get('/generate-pdf', protect, async (req, res) => {
  try {
    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });
    const metrics = await HealthMetrics.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });
    const user = await User.findById(req.user._id);

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=health-report.pdf`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, doc.page.width, 80).fill('#0f172a');
    doc.fillColor('#38bdf8').fontSize(22).font('Helvetica-Bold')
      .text('AI Health Intelligence Platform', 50, 25);
    doc.fillColor('#94a3b8').fontSize(10)
      .text(`Health Report — ${new Date().toLocaleDateString()}`, 50, 52);

    doc.moveDown(3);

    // Patient Info
    doc.fillColor('#1e293b').fontSize(16).font('Helvetica-Bold')
      .text('Patient Information', 50, 100);
    doc.moveTo(50, 118).lineTo(545, 118).strokeColor('#e2e8f0').stroke();

    doc.fontSize(11).font('Helvetica').fillColor('#475569');
    doc.text(`Name: ${user.name}`, 50, 128);
    doc.text(`Email: ${user.email}`, 50, 144);
    doc.text(`Report Date: ${new Date().toLocaleString()}`, 50, 160);

    // Health Score
    doc.moveDown(2);
    doc.fillColor('#1e293b').fontSize(16).font('Helvetica-Bold')
      .text('Overall Health Score', 50, 190);
    doc.moveTo(50, 208).lineTo(545, 208).strokeColor('#e2e8f0').stroke();

    const score = prediction?.healthScore || 0;
    const scoreColor = score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
    doc.fontSize(36).font('Helvetica-Bold').fillColor(scoreColor)
      .text(`${score}/100`, 50, 218);
    doc.fontSize(11).font('Helvetica').fillColor('#64748b')
      .text(score>=70?'Good — Keep it up!':score>=50?'Moderate — Needs attention':'Low — Immediate action required', 120, 232);

    // Risk Predictions
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#1e293b')
      .text('Disease Risk Predictions', 50, 280);
    doc.moveTo(50, 298).lineTo(545, 298).strokeColor('#e2e8f0').stroke();

    const risks = [
      ['Diabetes Risk',  prediction?.diabetesRisk,  prediction?.diabetesScore],
      ['Heart Disease',  prediction?.heartRisk,      prediction?.heartScore],
      ['Obesity Risk',   prediction?.obesityRisk,    prediction?.obesityScore],
      ['Sleep Disorder', prediction?.sleepRisk,      prediction?.sleepScore],
      ['Stress Level',   prediction?.stressRisk,     prediction?.stressScore],
    ];

    let y = 308;
    risks.forEach(([name, risk, score]) => {
      const c = risk==='High'?'#ef4444':risk==='Moderate'?'#f59e0b':'#10b981';
      doc.fontSize(11).font('Helvetica').fillColor('#1e293b').text(`${name}:`, 50, y);
      doc.fillColor(c).font('Helvetica-Bold').text(`${risk} (${score}%)`, 180, y);
      y += 20;
    });

    // Health Metrics
    y += 10;
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#1e293b').text('Health Metrics', 50, y);
    y += 18;
    doc.moveTo(50, y).lineTo(545, y).strokeColor('#e2e8f0').stroke();
    y += 10;

    const metricsList = [
      ['BMI',            metrics?.bmi,            'kg/m²'],
      ['Blood Pressure', metrics?.bloodPressure,   'mmHg'],
      ['Glucose',        metrics?.glucose,         'mg/dL'],
      ['Cholesterol',    metrics?.cholesterol,     'mg/dL'],
      ['Heart Rate',     metrics?.heartRate,       'bpm'],
      ['Sleep Hours',    metrics?.sleepHours,      'hours/night'],
      ['Exercise',       metrics?.exerciseFrequency,'days/week'],
      ['Water Intake',   metrics?.waterIntake,     'glasses/day'],
      ['Stress Level',   metrics?.stressLevel,     '/10'],
    ];

    metricsList.forEach(([name, val, unit]) => {
      doc.fontSize(10).font('Helvetica').fillColor('#475569')
        .text(`${name}: ${val} ${unit}`, 50, y);
      y += 16;
    });

    // AI Insights
    if (prediction?.aiInsights?.length) {
      y += 10;
      doc.fontSize(16).font('Helvetica-Bold').fillColor('#1e293b')
        .text('AI Recommendations', 50, y);
      y += 18;
      doc.moveTo(50, y).lineTo(545, y).strokeColor('#e2e8f0').stroke();
      y += 10;

      prediction.aiInsights.forEach((insight) => {
        doc.fontSize(10).font('Helvetica').fillColor('#475569')
          .text(`• ${insight}`, 50, y, { width: 495, lineBreak: true });
        y += 30;
      });
    }

    // Footer
    doc.fontSize(9).fillColor('#94a3b8')
      .text('⚠️ This report is generated by AI and is not a medical diagnosis. Please consult a qualified doctor.',
        50, doc.page.height - 50, { width: 495, align: 'center' });

    doc.end();
  } catch(e) {
    res.status(500).json({ message: 'PDF generation failed', error: e.message });
  }
});

// ── Voice command process ───────────────────────────────────────
router.post('/voice-command', protect, async (req, res) => {
  try {
    const { transcript } = req.body;

    const prompt = `Extract health metrics from this voice command. 
Voice input: "${transcript}"

Return ONLY this JSON (use null for values not mentioned):
{
  "understood": true,
  "action": "save_metrics|add_goal|get_insights|unknown",
  "metrics": {
    "weight": null,
    "bloodPressure": null,
    "glucose": null,
    "sleepHours": null,
    "exerciseFrequency": null,
    "waterIntake": null,
    "stressLevel": null,
    "heartRate": null
  },
  "goal": {
    "title": null,
    "category": null,
    "targetValue": null,
    "unit": null
  },
  "response": "friendly confirmation message of what was understood",
  "missing": ["list of important metrics not provided"]
}`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.1 }
    });

    const text = response.message.content;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON');
    const result = JSON.parse(jsonMatch[0]);
    res.json(result);
  } catch(e) {
    res.status(500).json({ message: e.message });
  }
});

// ── Analyze Food ────────────────────────────────────────────────
router.post('/analyze-food', protect, async (req, res) => {
  try {
    const { foodItem } = req.body;

    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    // FIX: Updated the prompt to use placeholders so the AI generates dynamic data
    const prompt = `You are an expert nutrition AI. Analyze the food item: "${foodItem}".
Consider the patient's health risks: Diabetes: ${prediction?.diabetesRisk||'Low'}, Heart: ${prediction?.heartRisk||'Low'}, Obesity: ${prediction?.obesityRisk||'Low'}.

Provide accurate nutritional estimates per standard serving.

Return ONLY valid JSON matching this exact structure, with NO markdown formatting:
{
  "foodName": "${foodItem}",
  "calories": <number>,
  "protein": <number in grams>,
  "carbs": <number in grams>,
  "fat": <number in grams>,
  "fiber": <number in grams>,
  "sugar": <number in grams>,
  "sodium": <number in mg>,
  "safeFor": ["list of conditions it is safe for based on patient risks"],
  "avoidFor": ["list of conditions to avoid for based on patient risks"],
  "healthScore": <number 1-10>,
  "verdict": "<short verdict like 'Excellent', 'Moderate', 'Avoid'>",
  "reason": "<1 sentence explaining why based on patient risks>",
  "alternatives": ["<healthier alt 1>", "<healthier alt 2>"],
  "portionAdvice": "<recommended portion size>",
  "indianContext": "<how it fits in an Indian diet context>"
}`;

    const response = await ollama.chat({
      model: 'llama3.2',
      messages: [{ role: 'user', content: prompt }],
      options: { temperature: 0.2, num_predict: 400 } // Slightly bumped temperature to allow dynamic generation
    });

    const text = response.message.content.trim();
    let food = null;

    try { food = JSON.parse(text); } catch {}
    if (!food) {
      const match = text.match(/\{[\s\S]*\}/);
      if (match) try { food = JSON.parse(match[0]); } catch {}
    }
    if (!food) {
      const cleaned = text.replace(/```json/g,'').replace(/```/g,'').trim();
      const match2 = cleaned.match(/\{[\s\S]*\}/);
      if (match2) try { food = JSON.parse(match2[0]); } catch {}
    }

    if (!food) {
      food = {
        foodName: foodItem,
        calories: 200, protein: 8, carbs: 25, fat: 6,
        fiber: 2, sugar: 4, sodium: 150,
        safeFor: [], avoidFor: [],
        healthScore: 5,
        verdict: 'Moderate',
        reason: 'Unable to fully analyze. Consume in moderation.',
        alternatives: ['Fresh fruits', 'Vegetables', 'Whole grains'],
        portionAdvice: 'One serving (100g)',
        indianContext: 'Common in Indian diet'
      };
    }

    res.json({ food });
  } catch(e) {
    res.status(500).json({ message: e.message });
  }
});
// ── Analyze Food Image (Vision) ──────────────────────────────────
// ── Analyze Food Image (Vision) ──────────────────────────────────
router.post('/analyze-food-image', protect, async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({ message: 'No image provided' });
    }

    const prediction = await Prediction.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    // Clean base64 — remove data URL prefix if present
    const cleanBase64 = base64Image.replace(/^data:image\/[a-z]+;base64,/, '');

    console.log('🖼️ Analyzing food image with LLaVA...');
    console.log('Base64 length:', cleanBase64.length);

    const response = await ollama.chat({
      model: 'llava',
      messages: [{
        role: 'user',
        content: `Look at this food image carefully. Identify what food this is and provide nutritional information per standard serving.

Patient health risks to consider:
- Diabetes: ${prediction?.diabetesRisk || 'Low'}
- Heart Disease: ${prediction?.heartRisk || 'Low'}  
- Obesity: ${prediction?.obesityRisk || 'Low'}

Respond with ONLY a JSON object, no other text:
{
  "foodName": "name of the food you see",
  "calories": 250,
  "protein": 10,
  "carbs": 30,
  "fat": 8,
  "fiber": 3,
  "sugar": 5,
  "sodium": 200,
  "safeFor": ["heart disease"],
  "avoidFor": ["diabetes"],
  "healthScore": 7,
  "verdict": "Healthy",
  "reason": "Good source of protein",
  "alternatives": ["Brown rice", "Salad"],
  "portionAdvice": "1 cup (150g)",
  "indianContext": "Common South Indian breakfast"
}`,
        images: [cleanBase64]
      }],
      options: {
        temperature: 0.1,
        num_predict: 600,
        num_ctx: 4096
      }
    });

    const text = response.message.content.trim();
    console.log('LLaVA response:', text.substring(0, 200));

    let food = null;

    // Try parsing methods
    try { food = JSON.parse(text); } catch {}

    if (!food) {
      const match = text.match(/\{[\s\S]*?\}/);
      if (match) try { food = JSON.parse(match[0]); } catch {}
    }

    if (!food) {
      const cleaned = text
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();
      try { food = JSON.parse(cleaned); } catch {}
      if (!food) {
        const match2 = cleaned.match(/\{[\s\S]*\}/);
        if (match2) try { food = JSON.parse(match2[0]); } catch {}
      }
    }

    // Extract food name from text if JSON failed
    if (!food) {
      console.log('JSON parsing failed, extracting from text');
      const nameMatch = text.match(/(?:see|shows?|appears? to be|looks? like|is)\s+([a-zA-Z\s]+?)(?:\.|,|\n)/i);
      const foodName = nameMatch ? nameMatch[1].trim() : 'Food Item';

      food = {
        foodName,
        calories: 200, protein: 8, carbs: 25, fat: 6,
        fiber: 2, sugar: 4, sodium: 150,
        safeFor: [], avoidFor: [],
        healthScore: 5,
        verdict: 'Moderate',
        reason: 'AI identified the food but could not format response. Nutritional values are estimates.',
        alternatives: ['Fresh vegetables', 'Whole grains', 'Lean protein'],
        portionAdvice: 'One standard serving (100g)',
        indianContext: 'Consume in moderation as part of balanced diet'
      };
    }

    res.json({ food });

  } catch (error) {
    console.error('Vision AI error:', error.message);

    // Check if it's a model error
    if (error.message?.includes('model runner') || error.message?.includes('stopped')) {
      return res.status(503).json({
        message: 'LLaVA model crashed due to memory. Try: 1) Close other apps 2) Use smaller image 3) Restart Ollama',
        hint: 'Run: ollama pull llava:7b-q4_0 for smaller model'
      });
    }

    res.status(500).json({ message: error.message });
  }
});

// Single export at the very bottom
module.exports = router;