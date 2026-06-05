const { fetchJobsFromAPIs } = require("./apiJobs"); // your API file
const { assignIds, deduplicate, filterAndRank } = require("./scorer");
const { sendEmail } = require("./mailer");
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

    if (finalJobs.length === 0) {
      logger.info("⚠️ No matching jobs after filtering");
      return;
    }

    // Step 4
    await sendEmail(finalJobs);

    logger.info(`📧 Email sent with ${finalJobs.length} jobs`);
  } catch (err) {
    logger.error("❌ Pipeline failed:", err.message);
    throw err;
  }
}

module.exports = { runJobSearch };