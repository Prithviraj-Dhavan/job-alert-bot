// ================================================================
//  src/scheduler.js
//  Per-minute precision alert scheduler.
//  Guarantees each user gets alerts sharp at their configured time.
// ================================================================

const cron = require("node-cron");
const { getAllUsers } = require("./userStore");
const { runAlertForUser } = require("./jobRunner");
const { resetAlertedJobs } = require("./store");
const logger = require("./logger");

let isRunningCheck = false;

// Format current time and date in specified timezone
function getTimeInZone(timeZone = "Asia/Kolkata") {
  try {
    const now = new Date();
    const timeStr = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);

    const dateStr = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);

    return { timeStr, dateStr };
  } catch (err) {
    // Fallback to UTC if timezone is invalid
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`;
    const dateStr = now.toISOString().slice(0, 10);
    return { timeStr, dateStr };
  }
}

// ── Check all subscribers against the clock ──────────────────────
async function checkAndDispatchAlerts() {
  if (isRunningCheck) return;
  isRunningCheck = true;

  try {
    const users = getAllUsers();
    if (!users || users.length === 0) {
      isRunningCheck = false;
      return;
    }

    for (const user of users) {
      // Must have active alerts and an email
      if (user.alertsEnabled === false || !user.email) {
        continue;
      }

      const userTz = user.timezone || "Asia/Kolkata";
      const targetTime = (user.alertTime || "09:00").trim();
      const { timeStr, dateStr } = getTimeInZone(userTz);

      // Trigger condition: exact minute match AND hasn't already received today's alert
      if (timeStr === targetTime && user.lastAlertSentDate !== dateStr) {
        logger.info(`⏰ [Scheduler] Sharp alert match for ${user.email} at ${timeStr} (${userTz})!`);
        try {
          await runAlertForUser(user);
        } catch (err) {
          logger.error(`❌ [Scheduler] Error delivering alert to ${user.email}:`, err.message);
        }
      }
    }
  } catch (err) {
    logger.error("❌ [Scheduler] Tick failed:", err.message);
  } finally {
    isRunningCheck = false;
  }
}

// ── Initialize the scheduler ─────────────────────────────────────
function initScheduler() {
  logger.info("⏱️ Initializing precision alert scheduler (running every minute)...");

  // Every minute at second 0: "* * * * *"
  cron.schedule("* * * * *", () => {
    checkAndDispatchAlerts();
  });

  // Weekly cache reset — Monday 00:00 UTC
  cron.schedule("0 0 * * 1", () => {
    resetAlertedJobs();
    logger.info("🧹 Weekly cache reset — alerted jobs list cleared");
  }, { timezone: "UTC" });

  logger.info("✅ Precision alert scheduler active!");
}

module.exports = {
  initScheduler,
  checkAndDispatchAlerts,
  getTimeInZone,
};
