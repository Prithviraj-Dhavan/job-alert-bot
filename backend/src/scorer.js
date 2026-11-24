// ================================================================
//  FINAL SCORER (USER-AWARE & DYNAMIC)
// ================================================================

const crypto = require("crypto");
const { getProfile } = require("./profile");
const logger = require("./logger");

// ── Create ID ───────────────────────────────────────────────────
function makeKey(job) {
  const raw = `${(job.title || "").toLowerCase()}|${(job.company || "").toLowerCase()}`;
  return crypto.createHash("md5").update(raw).digest("hex").slice(0, 12);
}

// ── Assign IDs ──────────────────────────────────────────────────
function assignIds(jobs) {
  return jobs.map(j => ({ ...j, id: makeKey(j) }));
}

// ── Deduplicate ─────────────────────────────────────────────────
function deduplicate(jobs) {
  const seen = new Set();
  const unique = jobs.filter(j => {
    if (seen.has(j.id)) return false;
    seen.add(j.id);
    return true;
  });

  logger.info(`🔁 Dedup: ${jobs.length} → ${unique.length} unique jobs`);
  return unique;
}

// ── Score Job for a given profile ───────────────────────────────
function scoreJob(job, profile = null) {
  const userProfile = profile || getProfile();

  const text = [
    job.title || "",
    job.description || "",
    job.company || "",
    job.location || ""
  ].join(" ").toLowerCase();

  let score = 0;

  // ✅ Skills match
  const userSkills = userProfile.skills || [];
  const matched = userSkills.filter(skill =>
    skill && text.includes(String(skill).toLowerCase())
  );
  score += Math.min(matched.length * 10, 50);

  // ✅ Job type match
  const jobTypes = userProfile.jobTypeKeywords || ["intern", "internship", "fresher"];
  if (jobTypes.some(k => k && text.includes(String(k).toLowerCase()))) {
    score += 20;
  }

  // ✅ Location match
  const locations = userProfile.locationKeywords || ["remote", "india"];
  if (locations.some(k => k && text.includes(String(k).toLowerCase()))) {
    score += 10;
  }

  return {
    ...job,
    matchScore: Math.min(score, 100),
    matchedSkills: matched
  };
}

// ── FILTER + RANK ───────────────────────────────────────────────
function filterAndRank(jobs, profile = null) {
  const userProfile = profile || getProfile();
  const minScore = userProfile.minMatchScore !== undefined ? userProfile.minMatchScore : 20;
  const maxJobs = userProfile.maxJobsPerEmail || 15;

  const scored = jobs
    .map(j => scoreJob(j, userProfile))
    .filter(j => j.matchScore >= minScore)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, maxJobs);

  logger.info(
    `🤖 Scoring for ${userProfile.email || "user"}: ${jobs.length} jobs → ${scored.length} passed (≥${minScore})`
  );

  return scored;
}

// ✅ EXPORTS
module.exports = {
  assignIds,
  deduplicate,
  scoreJob,
  filterAndRank,
};
