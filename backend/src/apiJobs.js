// ================================================================
//  APIs FETCHER (FINAL WORKING)
// ================================================================

const axios = require("axios");
const logger = require("./logger");

// ── Remotive API ────────────────────────────────────────────────
async function fetchRemotive() {
  try {
    const res = await axios.get("https://remotive.com/api/remote-jobs");
    const jobs = res.data.jobs.slice(0, 15).map(job => ({
      title: job.title,
      company: job.company_name,
      location: job.candidate_required_location || "Remote",
      salary: job.salary || "Not specified",
      description: job.description || "",
      applyLink: job.url,
      postedAgo: "recent",
      platform: "Remotive"
    }));

    logger.info(`[Remotive] ${jobs.length} jobs fetched`);
    return jobs;

  } catch (err) {
    logger.error("[Remotive] Failed:", err.message);
    return [];
  }
}

// ── Arbeitnow API ───────────────────────────────────────────────
async function fetchArbeitnow() {
  try {
    const res = await axios.get("https://www.arbeitnow.com/api/job-board-api");
    const jobs = res.data.data.slice(0, 15).map(job => ({
      title: job.title,
      company: job.company_name,
      location: job.location || "Remote",
      salary: "Not specified",
      description: job.description || "",
      applyLink: job.url,
      postedAgo: "recent",
      platform: "Arbeitnow"
    }));

    logger.info(`[Arbeitnow] ${jobs.length} jobs fetched`);
    return jobs;

  } catch (err) {
    logger.error("[Arbeitnow] Failed:", err.message);
    return [];
  }
}

// ── MAIN FUNCTION (THIS WAS MISSING ❌ NOW FIXED ✅)
async function fetchJobsFromAPIs() {
  logger.info("🌐 Fetching jobs from APIs...");

  const [r1, r2] = await Promise.all([
    fetchRemotive(),
    fetchArbeitnow()
  ]);

  const allJobs = [...r1, ...r2];

  logger.info(`✅ Total jobs fetched: ${allJobs.length}`);
  return allJobs;
}

// ✅ EXPORT THIS (VERY IMPORTANT)
module.exports = {
  fetchJobsFromAPIs
};