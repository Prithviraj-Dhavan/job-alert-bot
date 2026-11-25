// ================================================================
//  src/scheduler.js
//  Precision Alarm-Clock Alert Scheduler.
//  Guarantees each user gets alerts sharp at their configured time.
// ================================================================

const cron = require("node-cron");
const { getAllUsers, updateLastAlertSent } = require("./userStore");
const { runAlertForUser } = require("./jobRunner");
const { resetAlertedJobs } = require("./store");
const logger = require("./logger");

let isRunningCheck = false;

// Standardize time strings to strict 24-hr "HH:mm" (e.g. "9:00" -> "09:00")
function normalizeTime(t) {
  if (!t) return "09:00";
  const parts = String(t).trim().split(":");
  const h = parts[0] ? parts[0].padStart(2, "0") : "00";
  const m = parts[1] ? parts[1].padStart(2, "0") : "00";
  return `${h}:${m}`;
}

// Format current time and date in specified IANA timezone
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

    return { timeStr: normalizeTime(timeStr), dateStr };
  } catch (err) {
    // Fallback to UTC if timezone is invalid
    const now = new Date();
    const timeStr = `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}`;
    const dateStr = now.toISOString().slice(0, 10);
    return { timeStr, dateStr };
  }
}

// ── Check all subscribers against the clock (Alarm Logic) ────────
async function checkAndDispatchAlerts() {
  if (isRunningCheck) return;
  isRunningCheck = true;

  try {
    const users = getAllUsers();
    if (!users || users.length === 0) {
      isRunningCheck = false;
      return;
    }

    const dueUsers = [];

    // Step 1: Instant snapshot check for all users whose alarm is due this exact minute
    for (const user of users) {
      if (user.alertsEnabled === false || !user.email) {
        continue;
      }

      const userTz = user.timezone || "Asia/Kolkata";
      const targetTime = normalizeTime(user.alertTime || "09:00");
      const { timeStr, dateStr } = getTimeInZone(userTz);

      // Trigger condition: exact minute match AND hasn't already received today's alert
      if (timeStr === targetTime && user.lastAlertSentDate !== dateStr) {
        dueUsers.push({ user, timeStr, dateStr, userTz });
      }
    }

    // Step 2: Concurrently fire alarms for all due users so nobody is delayed
    if (dueUsers.length > 0) {
      logger.info(`⏰ [Scheduler Alarm] ${dueUsers.length} alert(s) due sharp right now!`);

      await Promise.allSettled(
        dueUsers.map(async ({ user, timeStr, dateStr, userTz }) => {
          logger.info(`🔔 [Alarm Fired] Sharp alert triggered for ${user.email} at ${timeStr} (${userTz})`);

          // Immediately mark as sent for today to prevent any duplicate dispatch in the same minute
          updateLastAlertSent(user.email, dateStr);

          try {
            await runAlertForUser(user);
            logger.info(`✅ [Alarm Delivered] Successfully delivered digest to ${user.email}`);
          } catch (err) {
            logger.error(`❌ [Alarm Error] Failed to deliver alert to ${user.email}:`, err.message);
          }
        })
      );
    }
  } catch (err) {
    logger.error("❌ [Scheduler] Tick failed:", err.message);
  } finally {
    isRunningCheck = false;
  }
}

// ── Initialize the scheduler ─────────────────────────────────────
function initScheduler() {
  logger.info("⏱️ Initializing precision alert scheduler (running every 20 seconds for sharp alarm delivery)...");

  // High-precision clock tick every 20 seconds (catches every scheduled minute at :00, :20, :40)
  cron.schedule("*/20 * * * * *", () => {
    checkAndDispatchAlerts();
  });

  // Weekly cache reset — Monday 00:00 UTC
  cron.schedule("0 0 * * 1", () => {
    resetAlertedJobs();
    logger.info("🧹 Weekly cache reset — alerted jobs list cleared");
  }, { timezone: "UTC" });

  logger.info("✅ Precision alert scheduler active! Alarm will fire sharp at scheduled times.");
}

module.exports = {
  initScheduler,
  checkAndDispatchAlerts,
  getTimeInZone,
  normalizeTime,
};
