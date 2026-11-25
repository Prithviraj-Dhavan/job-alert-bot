// ================================================================
//  src/jobRunner.js
//  Orchestrates job search, filtering, hybrid pgvector scoring,
//  and Groq LLM grounded explanations.
// ================================================================

const { fetchJobsFromAPIs } = require("./apiJobs");
const { assignIds, deduplicate, filterAndRank } = require("./scorer");
const { sendEmailAlert } = require("./emailService");
const { getState, saveState } = require("./store");
const { getProfile } = require("./profile");
const { updateLastAlertSent } = require("./userStore");
const { matchAndExplainViaAI } = require("./aiClient");
const logger = require("./logger");

// Simple short-lived in-memory cache for API jobs (3 minutes) to avoid repeated API rate limits
let cachedRawJobs = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 3 * 60 * 1000;

async function getRawJobs(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedRawJobs && (now - lastFetchTime) < CACHE_TTL_MS) {
    logger.info(`📦 Using cached API jobs (${cachedRawJobs.length} listings)`);
    return cachedRawJobs;
  }

  logger.info("📡 Fetching fresh jobs from job APIs...");
  const jobs = await fetchJobsFromAPIs();
  cachedRawJobs = jobs;
  lastFetchTime = now;
  return jobs;
}

// ── Apply search filters ─────────────────────────────────────────
function applyFilters(jobs, filters = {}) {
  const { keyword, country, type } = filters;

  return jobs.filter(job => {
    const text = (
      (job.title || "") +
      " " +
      (job.company || "") +
      " " +
      (job.location || "") +
      " " +
      (job.description || "")
    ).toLowerCase();

    // 🔹 KEYWORD FILTER
    if (keyword && !text.includes(keyword.toLowerCase())) {
      return false;
    }

    // 🔹 COUNTRY FILTER
    if (country) {
      const loc = (job.location || "").toLowerCase();

      if (country.toLowerCase() === "india") {
        if (!loc.includes("india")) return false;
      } else if (country.toLowerCase() === "remote") {
        if (!loc.includes("remote")) return false;
      } else {
        if (loc.includes("india")) return false;
      }
    }

    // 🔹 TYPE FILTER
    if (type) {
      const t = text;
      if (type === "internship") {
        if (!t.includes("intern")) return false;
      }
      if (type === "job") {
        if (t.includes("intern")) return false;
      }
    }

    return true;
  });
}

// ── MAIN PIPELINE FUNCTION (HYBRID RETRIEVAL + GROQ EXPLANATIONS) ───
async function runJobSearch(filters = {}, targetProfile = null, options = { sendEmail: true }) {
  try {
    const profile = targetProfile || getProfile();

    let jobs = await getRawJobs(Boolean(options.forceRefresh));
    logger.info(`🌐 Total jobs in pool: ${jobs.length}`);

    // Apply filters
    jobs = applyFilters(jobs, filters);
    logger.info(`🎯 After search filters: ${jobs.length}`);

    // Dedup and assign IDs
    jobs = assignIds(jobs);
    jobs = deduplicate(jobs);

    let finalJobs = [];

    // 1. Try Hybrid Vector Search & Groq LLM Explanations via FastAPI Microservice
    const aiResults = await matchAndExplainViaAI(profile, jobs);
    if (aiResults && aiResults.length > 0) {
      finalJobs = aiResults;
      logger.info(`⚡ Ranked ${finalJobs.length} jobs using FastAPI + pgvector + Groq`);
    } else {
      // 2. Fallback to local scoring engine if AI service is temporarily offline
      logger.info("ℹ️ Using local scoring engine fallback");
      finalJobs = filterAndRank(jobs, profile);
    }

    // Fallback: If 0 jobs matched strict criteria but raw jobs exist in pool,
    // relax threshold so the subscriber always receives their scheduled daily digest
    if (finalJobs.length === 0 && jobs.length > 0) {
      logger.info("ℹ️ Relaxing match threshold so subscriber receives the top active tech roles");
      const relaxedProfile = { ...profile, minMatchScore: 0 };
      finalJobs = filterAndRank(jobs, relaxedProfile).slice(0, 5);
    }

    // Update global dashboard state
    const state = getState();
    state.lastRun = new Date().toISOString();
    state.latestMatchedJobs = finalJobs;

    if (finalJobs.length === 0) {
      logger.info(`⚠️ No matching jobs found for ${profile.email || "user"}`);
      saveState(state);
      return [];
    }

    // Send email alert only if requested and a valid destination email is configured
    const targetEmail = (profile?.email || "").trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (options.sendEmail !== false && targetEmail && emailRegex.test(targetEmail)) {
      await sendEmailAlert(finalJobs, profile);
      state.totalAlertsSent = (state.totalAlertsSent || 0) + 1;
      logger.info(`📧 Dispatched alert email to ${targetEmail} with ${finalJobs.length} jobs`);
    } else if (options.sendEmail !== false && !targetEmail) {
      logger.info("ℹ️ Alert email skipped: No destination email configured for this search");
    }

    saveState(state);
    return finalJobs;
  } catch (err) {
    logger.error("❌ Pipeline failed:", err.message);
    throw err;
  }
}

// ── Scheduled Alert Runner for a Specific User ───────────────────
async function runAlertForUser(user) {
  if (!user || !user.email) {
    logger.warn("[AlertRunner] Cannot run alert: user or email missing");
    return [];
  }

  const tz = user.timezone || "Asia/Kolkata";
  const todayDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  logger.info(`⚡ Running scheduled alert for ${user.email} (${user.name}) at ${user.alertTime || "09:00"} (${tz})`);

  try {
    const finalJobs = await runJobSearch({}, user, { sendEmail: true });

    // Mark as sent for today so it doesn't trigger again today
    updateLastAlertSent(user.email, todayDate);

    logger.info(`✅ Scheduled alert successfully processed for ${user.email}`);
    return finalJobs;
  } catch (err) {
    logger.error(`❌ Failed scheduled alert for ${user.email}:`, err.message);
    throw err;
  }
}

module.exports = {
  runJobSearch,
  runAlertForUser,
};
