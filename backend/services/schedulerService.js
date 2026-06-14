const cron = require('node-cron');
const User = require('../models/users');
const Prediction = require('../models/Prediction');
const HealthMetrics = require('../models/HealthMetrics');
const nodemailer = require('nodemailer');

const getTransporter = () => nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: { rejectUnauthorized: false }
});

const riskBadge = (v) => {
  const bg    = v==='High'?'#fee2e2':v==='Moderate'?'#fef3c7':'#d1fae5';
  const color = v==='High'?'#991b1b':v==='Moderate'?'#92400e':'#065f46';
  return `<span style="background:${bg};color:${color};padding:3px 10px;border-radius:20px;font-size:12px;font-weight:600">${v||'Low'}</span>`;
};

// ── 1. Weekly Health Report ─────────────────────────────────────
const scheduleWeeklyReports = () => {
  cron.schedule('0 8 * * 1', async () => {
    console.log('📧 Sending weekly health reports...');
    try {
      const users = await User.find({});
      for (const user of users) {
        const prediction = await Prediction.findOne({ userId: user._id })
          .sort({ createdAt: -1 });
        if (!prediction) continue;

        const insightsList = prediction.aiInsights
          ?.map(i => `<li style="margin-bottom:6px">${i}</li>`).join('') || '';

        await getTransporter().sendMail({
          from: `"AIHP Health" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: `Weekly Health Report — Score: ${prediction.healthScore}/100`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#0f172a;padding:24px;border-radius:12px 12px 0 0">
                <h1 style="color:#38bdf8;margin:0;font-size:20px">Weekly Health Report</h1>
                <p style="color:#94a3b8;margin:4px 0 0;font-size:12px">AIHP Platform</p>
              </div>
              <div style="padding:24px;border:1px solid #e2e8f0;border-top:none">
                <p style="color:#1e293b">Hello <strong>${user.name}</strong>,</p>
                <div style="background:#f0fdf4;border-radius:12px;padding:20px;margin:16px 0;text-align:center">
                  <div style="font-size:12px;color:#64748b">HEALTH SCORE</div>
                  <div style="font-size:48px;font-weight:700;color:#10b981">${prediction.healthScore}</div>
                  <div style="font-size:12px;color:#64748b">out of 100</div>
                </div>
                <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px">
                  ${[
                    ['Diabetes', prediction.diabetesRisk],
                    ['Heart',    prediction.heartRisk],
                    ['Obesity',  prediction.obesityRisk],
                    ['Sleep',    prediction.sleepRisk],
                    ['Stress',   prediction.stressRisk],
                  ].map(([k,v]) => `
                    <tr style="border-bottom:1px solid #f1f5f9">
                      <td style="padding:8px 0;color:#475569">${k} Risk</td>
                      <td style="padding:8px 0;text-align:right">${riskBadge(v)}</td>
                    </tr>
                  `).join('')}
                </table>
                ${insightsList ? `
                  <div style="background:#fef9c3;border-radius:8px;padding:16px">
                    <ul style="color:#475569;font-size:13px;margin:0;padding-left:18px;line-height:1.8">
                      ${insightsList}
                    </ul>
                  </div>
                ` : ''}
                <p style="color:#94a3b8;font-size:11px;margin-top:20px">
                  ⚠️ Not medical advice. Consult a doctor.
                </p>
              </div>
            </div>
          `
        });
        console.log(`✅ Weekly report sent to ${user.email}`);
      }
    } catch (err) {
      console.error('Weekly report error:', err.message);
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('✅ Weekly report scheduler started (Every Monday 8AM)');
};

// ── 2. Risk Alert (every hour) ──────────────────────────────────
const scheduleRiskAlerts = () => {
  cron.schedule('0 * * * *', async () => {
    console.log('🚨 Checking risk alerts...');
    try {
      const users = await User.find({});
      for (const user of users) {
        const prediction = await Prediction.findOne({ userId: user._id })
          .sort({ createdAt: -1 });
        if (!prediction) continue;

        const fmt = (score) => (score != null ? Number(score).toFixed(1) : 'N/A');

        const highRisks = [
          prediction.diabetesRisk === 'High' ? `Diabetes (${fmt(prediction.diabetesScore)}%)` : null,
          prediction.heartRisk    === 'High' ? `Heart Disease (${fmt(prediction.heartScore)}%)` : null,
          prediction.obesityRisk  === 'High' ? `Obesity (${fmt(prediction.obesityScore)}%)` : null,
          prediction.sleepRisk    === 'High' ? `Sleep Disorder (${fmt(prediction.sleepScore)}%)` : null,
          prediction.stressRisk   === 'High' ? `Stress (${fmt(prediction.stressScore)}%)` : null,
        ].filter(Boolean);

        const moderateRisks = [
          (prediction.diabetesScore >= 55) ? `Diabetes approaching High (${fmt(prediction.diabetesScore)}%)` : null,
          (prediction.heartScore    >= 55) ? `Heart approaching High (${fmt(prediction.heartScore)}%)` : null,
        ].filter(Boolean);

        if (highRisks.length === 0 && moderateRisks.length === 0) continue;

        const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
        if (prediction.createdAt < sixHoursAgo) continue;

        await getTransporter().sendMail({
          from: `"AIHP Health Alert" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: `⚠️ Health Risk Alert — ${highRisks.length} High Risk Detected`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#7f1d1d;padding:24px;border-radius:12px 12px 0 0">
                <h1 style="color:#fca5a5;margin:0;font-size:20px">⚠️ Health Risk Alert</h1>
                <p style="color:#fecaca;margin:4px 0 0;font-size:12px">AI Analysis — ${new Date().toLocaleString()}</p>
              </div>
              <div style="padding:24px;border:1px solid #fecaca;border-top:none;background:#fff">
                <p style="color:#1e293b">Hello <strong>${user.name}</strong>,</p>
                ${highRisks.length > 0 ? `
                  <div style="background:#fee2e2;border-radius:12px;padding:16px;margin:16px 0">
                    <div style="font-size:12px;font-weight:600;color:#991b1b;margin-bottom:10px">🔴 HIGH RISK</div>
                    ${highRisks.map(r => `
                      <div style="margin-bottom:6px">
                        <span style="color:#ef4444">🔴</span>
                        <strong style="color:#991b1b;font-size:14px"> ${r}</strong>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                ${moderateRisks.length > 0 ? `
                  <div style="background:#fef3c7;border-radius:12px;padding:16px;margin:16px 0">
                    <div style="font-size:12px;font-weight:600;color:#92400e;margin-bottom:10px">🟡 APPROACHING HIGH</div>
                    ${moderateRisks.map(r => `
                      <div style="margin-bottom:6px;color:#92400e;font-size:13px">⚠️ ${r}</div>
                    `).join('')}
                  </div>
                ` : ''}
                <div style="background:#f0fdf4;border-radius:8px;padding:16px;margin:16px 0">
                  <ul style="color:#475569;font-size:13px;margin:0;padding-left:18px;line-height:1.8">
                    <li>Schedule a consultation with your doctor</li>
                    <li>Submit a new health assessment</li>
                    <li>Review AI recommendations in Insights</li>
                  </ul>
                </div>
                ${prediction.aiInsights?.length ? `
                  <div style="background:#f8fafc;border-radius:8px;padding:16px">
                    <ul style="color:#475569;font-size:13px;margin:0;padding-left:18px;line-height:1.8">
                      ${prediction.aiInsights.slice(0,3).map(i=>`<li>${i}</li>`).join('')}
                    </ul>
                  </div>
                ` : ''}
                <p style="color:#94a3b8;font-size:11px;margin-top:16px">
                  ⚠️ Not a medical diagnosis. Consult a qualified doctor.
                </p>
              </div>
            </div>
          `
        });
        console.log(`🚨 Alert sent to ${user.email}`);
      }
    } catch (err) {
      console.error('Risk alert error:', err.message);
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('✅ Risk alert scheduler started (Every hour)');
};

// ── 3. Assessment Reminder ──────────────────────────────────────
const scheduleAssessmentReminders = () => {
  cron.schedule('0 10 * * *', async () => {
    console.log('📋 Checking assessment reminders...');
    try {
      const users = await User.find({});
      for (const user of users) {
        const lastMetric = await HealthMetrics.findOne({ userId: user._id })
          .sort({ createdAt: -1 });

        const daysSinceLast = lastMetric
          ? Math.floor((Date.now() - new Date(lastMetric.createdAt).getTime()) / (1000*60*60*24))
          : 999;

        if (daysSinceLast < 7) continue;

        await getTransporter().sendMail({
          from: `"AIHP Health" <${process.env.EMAIL_USER}>`,
          to: user.email,
          subject: `📋 Time for your weekly health check-in!`,
          html: `
            <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
              <div style="background:#0f172a;padding:24px;border-radius:12px 12px 0 0">
                <h1 style="color:#38bdf8;margin:0;font-size:20px">📋 Health Check-in Reminder</h1>
              </div>
              <div style="padding:24px;border:1px solid #e2e8f0;border-top:none">
                <p style="color:#1e293b">Hello <strong>${user.name}</strong>,</p>
                <p style="color:#475569;font-size:13px">
                  It's been <strong>${daysSinceLast} days</strong> since your last assessment.
                </p>
                <div style="background:#eff6ff;border-radius:12px;padding:20px;margin:16px 0">
                  <ul style="color:#475569;font-size:13px;margin:0;padding-left:18px;line-height:1.8">
                    <li>Track your health trends over time</li>
                    <li>Get updated AI risk predictions</li>
                    <li>Receive fresh personalized recommendations</li>
                  </ul>
                </div>
                <a href="http://localhost:3000/assessment"
                  style="display:inline-block;background:#0f172a;color:#fff;padding:12px 28px;
                    border-radius:8px;text-decoration:none;font-weight:600;font-size:14px">
                  Start Health Assessment →
                </a>
                <p style="color:#94a3b8;font-size:11px;margin-top:20px">
                  ⚠️ Not medical advice. Consult a doctor.
                </p>
              </div>
            </div>
          `
        });
        console.log(`📋 Reminder sent to ${user.email}`);
      }
    } catch (err) {
      console.error('Reminder error:', err.message);
    }
  }, { timezone: 'Asia/Kolkata' });

  console.log('✅ Assessment reminder scheduler started (Daily 10AM)');
};

module.exports = { scheduleWeeklyReports, scheduleRiskAlerts, scheduleAssessmentReminders };