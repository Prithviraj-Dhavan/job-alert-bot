// ================================================================
//  JobPulse AI — Full Backend Server
//  Author : Prithviraj Dhavan
//  Stack  : Node.js · Express · node-cron · Nodemailer · Twilio
//  Runs   : 24/7 on Render / Railway / any Node host
// ================================================================

require("dotenv").config();

const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const cron       = require("node-cron");
const path       = require("path");

const { runJobSearch }   = require("./src/jobRunner");
const { getState, resetAlertedJobs } = require("./src/store");
const routes             = require("./src/routes");
const logger             = require("./src/logger");

// ─── App setup ───────────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ─── API Routes ──────────────────────────────────────────────────
app.use("/api", routes);

// ─── Dashboard (serves public/index.html) ────────────────────────
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ─── Health check (Render pings this to keep free tier alive) ────
app.get("/health", (req, res) => {
  const state = getState();
  res.json({
    status    : "ok",
    uptime    : Math.floor(process.uptime()) + "s",
    lastRun   : state.lastRun,
    totalSent : state.totalAlertsSent,
    nextRun   : "Daily 9:00 AM IST",
  });
});

// ─── Cron Schedule ───────────────────────────────────────────────
//
//  "30 3 * * *"  →  9:00 AM IST every day
//  (Servers run UTC; IST = UTC + 5:30 → 3:30 UTC)
//
//  To test immediately, use "* * * * *" (every minute)
//
cron.schedule("30 3 * * *", () => {
  logger.info("⏰ Cron triggered — starting daily job search");
  runJobSearch().catch(err => logger.error("Cron run failed:", err.message));
}, { timezone: "UTC" });

// Weekly cleanup: reset alerted-job cache every Monday
cron.schedule("0 0 * * 1", () => {
  resetAlertedJobs();
  logger.info("🧹 Weekly cache reset — alerted jobs list cleared");
});

// ─── Start server ────────────────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`⚡ JobPulse AI server running on port ${PORT}`);
  logger.info(`   Dashboard : http://localhost:${PORT}`);
  logger.info(`   Health    : http://localhost:${PORT}/health`);
  logger.info(`   Alert to  : ${process.env.ALERT_TO || "(set ALERT_TO in .env)"}`);
  logger.info(`   Schedule  : Daily 9:00 AM IST`);

  // Fire once on startup so you can verify everything works
  if (process.env.RUN_ON_START !== "false") {
    logger.info("🚀 Running initial job search on startup...");
    runJobSearch().catch(err => logger.error("Startup run failed:", err.message));
  }
});

module.exports = app;
