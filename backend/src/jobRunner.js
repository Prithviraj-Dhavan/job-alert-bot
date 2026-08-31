const { fetchJobsFromAPIs } = require("./apiJobs"); // your API file
const { assignIds, deduplicate, filterAndRank } = require("./scorer");
const { sendEmailAlert } = require("./emailService");
const { getState, saveState } = require("./store");
const logger = require("./logger");

// ✅ APPLY FILTERS HERE
function applyFilters(jobs, filters = {}) {
  const { keyword, country, type } = filters;

  return jobs.filter(job => {
    const text = (
      job.title +
      " " +
      job.company +
      " " +
      job.location +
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
      } 
      else if (country.toLowerCase() === "remote") {
        if (!loc.includes("remote")) return false;
      } 
      else {
        // other countries → exclude India
        if (loc.includes("india")) return false;
      }
    }

    // 🔹 TYPE FILTER (IMPORTANT FIX)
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

// 🚀 MAIN FUNCTION
async function runJobSearch(filters = {}) {
  try {
    logger.info("📡 Step 1 — Fetching jobs...");

    let jobs = await fetchJobsFromAPIs();

    logger.info(`🌐 Total fetched: ${jobs.length}`);

    // ✅ APPLY FILTERS
    jobs = applyFilters(jobs, filters);

    logger.info(`🎯 After filters: ${jobs.length}`);

    // Step 2
    jobs = assignIds(jobs);
    jobs = deduplicate(jobs);

    // Step 3
    const finalJobs = filterAndRank(jobs);

    // Update state
    const state = getState();
    state.lastRun = new Date().toISOString();
    state.latestMatchedJobs = finalJobs;

    if (finalJobs.length === 0) {
      logger.info("⚠️ No matching jobs after filtering");
      saveState(state);
      return [];
    }

    // Step 4
    await sendEmailAlert(finalJobs);
    state.totalAlertsSent += 1;
    saveState(state);

    logger.info(`📧 Email sent with ${finalJobs.length} jobs`);
    return finalJobs;
  } catch (err) {
    logger.error("❌ Pipeline failed:", err.message);
    throw err;
  }
}

module.exports = { runJobSearch };