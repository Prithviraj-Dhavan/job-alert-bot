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

// ── Precision Opportunity Type Checking ────────────────────────
function isInternshipJob(job) {
  const title = (job.title || "").toLowerCase();
  const jobType = (job.jobType || "").toLowerCase();
  const tags = (job.tags || []).map(t => String(t).toLowerCase());

  // Strict word boundaries regex for internship
  const internRegex = /\b(intern|internship|interns|praktikum|praktikant|praktikantin|trainee|apprentice|apprenticeship|working student|werkstudent|co-op)\b/i;

  // Senior keywords that disqualify a job from being an internship
  const seniorDisqualifiers = /\b(senior|sr\.|lead|principal|staff|director|head of|manager|vp|architect)\b/i;

  if (seniorDisqualifiers.test(title) && !internRegex.test(title)) {
    return false;
  }

  return (
    internRegex.test(title) ||
    internRegex.test(jobType) ||
    tags.some(t => internRegex.test(t))
  );
}

function isFullTimeJob(job) {
  // Disqualify explicit internships
  if (isInternshipJob(job)) return false;

  const jobType = (job.jobType || "").toLowerCase();
  // If explicitly part-time or freelance without full-time
  if (jobType && (jobType.includes("part-time") || jobType.includes("freelance")) && !jobType.includes("full")) {
    return false;
  }

  return true;
}

// ── Precision Location Checking ──────────────────────────────────
function matchesLocation(job, locFilter) {
  if (!locFilter) return true;
  const target = String(locFilter).trim().toLowerCase();
  if (!target || target === "all" || target === "all regions") return true;

  const jobLoc = (job.location || "").toLowerCase();
  const jobTitle = (job.title || "").toLowerCase();
  const isRemote = Boolean(
    job.isRemote ||
    jobLoc.includes("remote") ||
    jobTitle.includes("remote") ||
    jobLoc.includes("anywhere") ||
    jobLoc.includes("worldwide") ||
    jobLoc.includes("global")
  );

  if (target === "remote" || target === "remote only") {
    return isRemote;
  }

  if (target === "india" || target === "india only") {
    const indiaHubs = ["india", "bangalore", "bengaluru", "hyderabad", "mumbai", "pune", "delhi", "noida", "gurgaon", "gurugram", "chennai", "kolkata", "ahmedabad", "remote in india"];
    const hasIndia = indiaHubs.some(k => jobLoc.includes(k) || jobTitle.includes(k));
    const isWorldwideRemote = (jobLoc.includes("anywhere") || jobLoc.includes("worldwide") || jobLoc === "remote") &&
      !jobLoc.includes("us only") && !jobLoc.includes("usa only") && !jobLoc.includes("europe only") && !jobLoc.includes("latam") && !jobLoc.includes("americas");
    return hasIndia || isWorldwideRemote;
  }

  if (target === "global" || target === "global (excl. india)") {
    return !jobLoc.includes("india");
  }

  if (target === "usa" || target === "united states" || target === "us") {
    return jobLoc.includes("usa") || jobLoc.includes("united states") || jobLoc.includes("us ") || jobLoc.endsWith("us") || jobLoc.includes("americas") || jobLoc.includes("north america");
  }

  if (target === "europe") {
    return jobLoc.includes("europe") || jobLoc.includes("germany") || jobLoc.includes("uk") || jobLoc.includes("united kingdom") || jobLoc.includes("france") || jobLoc.includes("netherlands") || jobLoc.includes("emea");
  }

  // Exact substring match for custom location (e.g. "Germany", "Berlin", "London")
  return jobLoc.includes(target) || (isRemote && (target === "remote" || target === "worldwide"));
}

// ── Apply search filters ─────────────────────────────────────────
function applyFilters(jobs, filters = {}, profile = {}) {
  const keyword = filters.keyword || "";
  const country = filters.country || "";
  const type = filters.type || "";

  // If user profile has specific location or type keywords and none provided in search filters
  const profileTypes = (profile?.jobTypeKeywords || []).map(k => String(k).toLowerCase());
  const profileLocations = (profile?.locationKeywords || []).map(k => String(k).toLowerCase());

  return jobs.filter(job => {
    // 1. Opportunity Format / Type Filter (STRICT)
    if (type === "internship") {
      if (!isInternshipJob(job)) return false;
    } else if (type === "job" || type === "full-time") {
      if (!isFullTimeJob(job)) return false;
    } else if (!type && profileTypes.length > 0) {
      const wantsOnlyIntern = profileTypes.some(t => t.includes("intern")) && !profileTypes.some(t => t.includes("full") || t.includes("lead") || t.includes("senior"));
      if (wantsOnlyIntern && !isInternshipJob(job)) return false;
    }

    // 2. Location Filter (STRICT)
    if (country) {
      if (!matchesLocation(job, country)) return false;
    } else if (profileLocations.length > 0) {
      const matchesAnyProfileLoc = profileLocations.some(loc => matchesLocation(job, loc));
      if (!matchesAnyProfileLoc) return false;
    }

    // 3. Keyword Filter (Searches Title, Company, Location, Tags & Description)
    if (keyword && keyword.trim()) {
      const kw = keyword.trim().toLowerCase();
      const searchable = [
        job.title || "",
        job.company || "",
        job.location || "",
        job.jobType || "",
        (job.tags || []).join(" "),
        (job.description || "").replace(/<[^>]*>?/gm, " ").slice(0, 1000)
      ].join(" ").toLowerCase();

      if (!searchable.includes(kw)) return false;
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

    // Apply strict search filters
    jobs = applyFilters(jobs, filters, profile);
    logger.info(`🎯 After strict search filters: ${jobs.length} jobs qualified`);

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

    // Fallback: If 0 jobs matched strict score cutoff but jobs passed the filter,
    // relax ONLY the skill score cutoff ON THE FILTERED POOL (preserving internship / location integrity)
    if (finalJobs.length === 0 && jobs.length > 0) {
      logger.info("ℹ️ Relaxing skill score cutoff on filtered jobs so subscriber receives the top relevant listings");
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
  isInternshipJob,
  isFullTimeJob,
  matchesLocation,
  applyFilters,
};
