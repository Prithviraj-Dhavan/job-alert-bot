// ================================================================
//  JobPulse AI — Full Backend Server
// ================================================================

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");

const { runJobSearch } = require("./src/jobRunner");
const { getState } = require("./src/store");
const { getAllUsers, getActiveUser } = require("./src/userStore");
const { initScheduler } = require("./src/scheduler");
const routes = require("./src/routes");
const logger = require("./src/logger");

// ─── App setup ───────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

// Serve compiled frontend in production
app.use(express.static(path.join(__dirname, "../frontend/dist")));

// ─── API Routes ──────────────────────────────────────────────────
app.use("/api", routes);

// ─── Health check ────────────────────────────────────────────────
app.get("/health", (req, res) => {
  const state = getState();
  const active = getActiveUser();
  const users = getAllUsers();

  res.json({
    status: "ok",
    uptime: Math.floor(process.uptime()) + "s",
    lastRun: state.lastRun,
    totalSent: state.totalAlertsSent,
    subscribersCount: users.length,
    activeUser: active.email || "(none)",
    nextRun: `Daily at ${active.alertTime || "09:00"} (${active.timezone || "IST"})`,
  });
});

// ─── Dashboard fallback (serve frontend index.html) ──────────────
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
});

// ─── Initialize Precision Per-Minute Scheduler ───────────────────
initScheduler();

// ─── Start server ────────────────────────────────────────────────
app.listen(PORT, () => {
  const active = getActiveUser();
  const users = getAllUsers();

  logger.info(`⚡ JobPulse AI server running on port ${PORT}`);
  logger.info(`   Dashboard       : http://localhost:${PORT}`);
  logger.info(`   Health          : http://localhost:${PORT}/health`);
  logger.info(`   Active User     : ${active.email || "(set email in dashboard profile)"}`);
  logger.info(`   Subscribers     : ${users.length} registered`);
  logger.info(`   Alert Time      : Sharp at ${active.alertTime || "09:00"} (${active.timezone || "Asia/Kolkata"})`);

  // Server startup: do NOT send automated emails on start. Only warm cache if explicitly requested.
  if (process.env.RUN_ON_START === "true" && active && active.email) {
    logger.info("🚀 Warming initial job search cache on startup (no email sent)...");
    runJobSearch({}, active, { sendEmail: false }).catch(err =>
      logger.error("Startup cache warmup failed:", err.message)
    );
  }
});

module.exports = app;
