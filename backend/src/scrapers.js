// ================================================================
//  FINAL SCRAPERS (API BASED - NO BLOCKING)
// ================================================================

const axios = require("axios");
const logger = require("./logger");

// ── Normalize ───────────────────────────────────────────────────
function normalize(job, platform) {
  return {
    id: "",
    title: (job.title || "").trim(),
    company: (job.company || "Unknown").trim(),
    location: (job.location || "Remote").trim(),
    salary: (job.salary || "Not specified").trim(),
    description: (job.description || "").trim(),
    applyLink: (job.applyLink || "").trim(),
    postedAgo: (job.postedAgo || "").trim(),
    platform,
    scrapedAt: new Date().toISOString(),
    matchScore: 0,
    matchedSkills: [],
    tags: [job.title, job.company, job.location]
      .join(" ")
      .toLowerCase()
      .split(/\W+/)
      .filter(Boolean),
  };
}

// ================================================================
//  API 1 — REMOTIVE
// ================================================================
async function fetchRemotive() {
  try {
    const res = await axios.get("https://remotive.com/api/remote-jobs");

    const jobs = res.data.jobs.slice(0, 15).map(job =>
      normalize({
        title: job.title,
        company: job.company_name,
        location: job.candidate_required_location,
        applyLink: job.url,
        description: job.description,
      }, "Remotive")
    );

    logger.info(`[Remotive] ${jobs.length} jobs fetched`);
    return jobs;

  } catch (err) {
    logger.warn("Remotive failed:", err.message);
    return [];
  }
}

// ================================================================
//  API 2 — ARBEITNOW
// ================================================================
async function fetchArbeitnow() {
  try {
    const res = await axios.get("https://www.arbeitnow.com/api/job-board-api");

    const jobs = res.data.data.slice(0, 15).map(job =>
      normalize({
        title: job.title,
        company: job.company_name,
        location: job.location,
        applyLink: job.url,
        description: job.description,
      }, "Arbeitnow")
    );

    logger.info(`[Arbeitnow] ${jobs.length} jobs fetched`);
    return jobs;

  } catch (err) {
    logger.warn("Arbeitnow failed:", err.message);
    return [];
  }
}

// ================================================================
//  MAIN FUNCTION (REPLACES ALL SCRAPERS)
// ================================================================
async function scrapeAll() {
  logger.info("🌐 Fetching jobs from APIs...");

  const [r1, r2] = await Promise.allSettled([
    fetchRemotive(),
    fetchArbeitnow(),
  ]);

  const all = [
    ...(r1.status === "fulfilled" ? r1.value : []),
    ...(r2.status === "fulfilled" ? r2.value : []),
  ];

  logger.info(`✅ Total jobs fetched: ${all.length}`);

  return all;
}

module.exports = { scrapeAll };