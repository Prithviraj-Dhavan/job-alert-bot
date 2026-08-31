// ================================================================
//  FINAL SCORER (FULLY FIXED - NO ERRORS)
// ================================================================

const crypto = require("crypto");
const { PROFILE } = require("./profile");   // ✅ CORRECT IMPORT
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

// ── Score Job ───────────────────────────────────────────────────
function scoreJob(job) {

  const text = [
    job.title || "",
    job.description || "",
    job.company || "",
    job.location || ""
  ].join(" ").toLowerCase();

  let score = 0;

  // ✅ Skills match
  const matched = (PROFILE.skills || []).filter(skill =>
    text.includes(skill.toLowerCase())
  );
  score += Math.min(matched.length * 10, 50);

  // ✅ Job type match
  if ((PROFILE.jobTypeKeywords || []).some(k =>
    text.includes(k.toLowerCase())
  )) {
    score += 20;
  }

  // ✅ Location match
  if ((PROFILE.locationKeywords || []).some(k =>
    text.includes(k.toLowerCase())
  )) {
    score += 10;
  }

  return {
    ...job,
    matchScore: Math.min(score, 100),
    matchedSkills: matched
  };
}

// ── FILTER + RANK ───────────────────────────────────────────────
function filterAndRank(jobs) {

  const scored = jobs
    .map(scoreJob)
    .filter(j => j.matchScore >= (PROFILE.minMatchScore || 20))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, PROFILE.maxJobsPerEmail || 10);

  logger.info(
    `🤖 Scoring: ${jobs.length} jobs → ${scored.length} passed (≥${PROFILE.minMatchScore || 20})`
  );

  return scored;
}

// ✅ EXPORTS
module.exports = {
  assignIds,
  deduplicate,
  filterAndRank,
};