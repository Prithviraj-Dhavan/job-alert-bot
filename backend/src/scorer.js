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
    job.location || "",
    job.jobType || "",
    (job.tags || []).join(" ")
  ].join(" ").toLowerCase();

  let score = 0;

  // ✅ Skills match (up to 50 points: 10 pts per matching skill)
  const userSkills = userProfile.skills || [];
  const matched = userSkills.filter(skill => {
    if (!skill || !String(skill).trim()) return false;
    const s = String(skill).trim().toLowerCase();
    // Word boundary test or substring for multi-word skills
    if (s.length <= 4) {
      const boundaryRegex = new RegExp(`\\b${s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}\\b`, "i");
      return boundaryRegex.test(text);
    }
    return text.includes(s);
  });
  score += Math.min(matched.length * 10, 50);

  // ✅ Job type match (up to 25 points) - word boundary matching
  const jobTypes = userProfile.jobTypeKeywords || ["intern", "internship", "fresher"];
  const matchesJobType = jobTypes.some(k => {
    if (!k) return false;
    const clean = String(k).trim().toLowerCase();
    const regex = new RegExp(`\\b${clean.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}\\b`, "i");
    return regex.test(job.title || "") || regex.test(job.jobType || "") || (job.tags || []).some(t => regex.test(t));
  });
  if (matchesJobType) {
    score += 25;
  }

  // ✅ Location match (up to 25 points)
  const locations = userProfile.locationKeywords || ["remote", "india"];
  const loc = (job.location || "").toLowerCase();
  const isLocMatched = locations.some(k => {
    if (!k) return false;
    const clean = String(k).trim().toLowerCase();
    if (clean === "remote") return job.isRemote || loc.includes("remote");
    return loc.includes(clean);
  });
  if (isLocMatched) {
    score += 25;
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
