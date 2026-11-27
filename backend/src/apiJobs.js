// ================================================================
//  APIs FETCHER (RICH POOL + PRESERVED TYPE & LOCATION METADATA)
// ================================================================

const axios = require("axios");
const logger = require("./logger");

// ── Remotive API ────────────────────────────────────────────────
async function fetchRemotive() {
  try {
    const res = await axios.get("https://remotive.com/api/remote-jobs", { timeout: 12000 });
    const rawList = res.data.jobs || [];
    // Take a generous batch (up to 100) so filters have rich options
    const jobs = rawList.slice(0, 100).map(job => ({
      title: job.title || "",
      company: job.company_name || "Unknown Company",
      location: job.candidate_required_location || "Remote",
      salary: job.salary || "Not specified",
      description: job.description || "",
      applyLink: job.url || "",
      postedAgo: "recent",
      platform: "Remotive",
      jobType: job.job_type || "full_time",
      isRemote: true,
      tags: Array.isArray(job.tags) ? job.tags : [],
    }));

    logger.info(`[Remotive] ${jobs.length} jobs fetched with rich metadata`);
    return jobs;
  } catch (err) {
    logger.error("[Remotive] Failed:", err.message);
    return [];
  }
}

// ── Arbeitnow API ───────────────────────────────────────────────
async function fetchArbeitnow() {
  try {
    const res = await axios.get("https://www.arbeitnow.com/api/job-board-api", { timeout: 12000 });
    const rawList = res.data.data || [];
    // Take a generous batch (up to 100)
    const jobs = rawList.slice(0, 100).map(job => {
      const types = Array.isArray(job.job_types) ? job.job_types : [job.job_types].filter(Boolean);
      return {
        title: job.title || "",
        company: job.company_name || "Unknown Company",
        location: job.location || (job.remote ? "Remote" : "Global"),
        salary: "Not specified",
        description: job.description || "",
        applyLink: job.url || "",
        postedAgo: "recent",
        platform: "Arbeitnow",
        jobType: types.join(", "),
        isRemote: Boolean(job.remote),
        tags: Array.isArray(job.tags) ? job.tags : [],
      };
    });

    logger.info(`[Arbeitnow] ${jobs.length} jobs fetched with rich metadata`);
    return jobs;
  } catch (err) {
    logger.error("[Arbeitnow] Failed:", err.message);
    return [];
  }
}

// ── MAIN FUNCTION ───────────────────────────────────────────────
async function fetchJobsFromAPIs() {
  logger.info("🌐 Fetching fresh jobs from job APIs...");

  const [r1, r2] = await Promise.all([
    fetchRemotive(),
    fetchArbeitnow()
  ]);

  const allJobs = [...r1, ...r2];
  logger.info(`✅ Total jobs fetched in pool: ${allJobs.length}`);
  return allJobs;
}

module.exports = {
  fetchJobsFromAPIs
};