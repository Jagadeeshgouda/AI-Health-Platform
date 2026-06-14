const app = require('./app');
const connectDB = require('./config/db');
const dotenv = require('dotenv');
const {
  scheduleWeeklyReports,
  scheduleRiskAlerts,
  scheduleAssessmentReminders
} = require('./services/schedulerService');

dotenv.config();

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);

    // Start all 3 automated schedulers
    scheduleWeeklyReports();
    scheduleRiskAlerts();
    scheduleAssessmentReminders();
  });
});