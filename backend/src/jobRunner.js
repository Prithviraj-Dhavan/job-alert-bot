// ================================================================
//  src/jobRunner.js
//  Orchestrates the full pipeline:
//    scrape → deduplicate → score → filter → alert (email + SMS)
// ================================================================

const { scrapeAll }                      = require("./scrapers");
const { assignIds, deduplicate, filterAndRank } = require("./scorer");
const { sendEmailAlert }                 = require("./emailService");
const { sendSMSAlert, sendWhatsAppAlert }= require("./smsService");
const { setLastRun, setRunning, saveJobs, isAlreadyAlerted, markAlerted } = require("./store");
const logger                             = require("./logger");

// ── Main pipeline ────────────────────────────────────────────────
async function runJobSearch() {
  // Guard: prevent overlapping runs
  if (global.__jobRunnerActive) {
    logger.warn("[Runner] Already running — skipping this trigger");
    return;
  }
  global.__jobRunnerActive = true;
  setRunning(true);

  const startTime = Date.now();
  logger.info("=".repeat(56));
  logger.info("⚡ JobPulse AI — pipeline started");
  logger.info("=".repeat(56));

  try {
    // ── Step 1: Scrape ──────────────────────────────────────────
    logger.info("📡 Step 1/4 — Scraping job platforms...");
    const rawJobs = await scrapeAll();

    if (rawJobs.length === 0) {
      logger.warn("⚠️  No jobs scraped. All platforms may have blocked or changed structure.");
      setLastRun(new Date().toISOString());
      return;
    }

    // ── Step 2: Deduplicate ─────────────────────────────────────
    logger.info("🔁 Step 2/4 — Deduplicating...");
    const withIds = assignIds(rawJobs);
    const unique  = deduplicate(withIds);

    // Remove jobs already alerted in this session
    const fresh = unique.filter(j => !isAlreadyAlerted(j.id));
    logger.info(`✨ Fresh (not yet alerted): ${fresh.length} jobs`);

    // ── Step 3: Score & filter ──────────────────────────────────
    logger.info("🤖 Step 3/4 — AI scoring & filtering...");
    const topJobs = filterAndRank(fresh);

    if (topJobs.length === 0) {
      logger.info("ℹ️  No high-match jobs found today — no alert sent.");
      setLastRun(new Date().toISOString());
      saveJobs([]);
      return;
    }

    // ── Step 4: Send alerts ─────────────────────────────────────
    logger.info(`📬 Step 4/4 — Sending alerts for ${topJobs.length} jobs...`);

    // Email (always on)
    await sendEmailAlert(topJobs);

    // SMS (optional — only if Twilio configured)
    await sendSMSAlert(topJobs);

    // WhatsApp (optional — only if Twilio WhatsApp configured)
    await sendWhatsAppAlert(topJobs);

    // Mark as alerted (prevent duplicates next run)
    topJobs.forEach(j => markAlerted(j.id));

    // Persist to store for dashboard
    saveJobs(topJobs);
    setLastRun(new Date().toISOString());

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    logger.info("=".repeat(56));
    logger.info(`✅ Pipeline complete in ${elapsed}s — ${topJobs.length} jobs sent`);
    logger.info("=".repeat(56));

    return topJobs;

  } catch (err) {
    logger.error("❌ Pipeline failed:", err.message);
    logger.error(err.stack);
    throw err;
  } finally {
    global.__jobRunnerActive = false;
    setRunning(false);
  }
}

module.exports = { runJobSearch };
