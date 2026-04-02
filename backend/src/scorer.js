// ================================================================
//  src/scorer.js
//  Scores each job against Prithviraj's profile (0–100)
//  and deduplicates by title + company fingerprint.
// ================================================================

const crypto  = require("crypto");
const PROFILE = require("./profile");
const logger  = require("./logger");

// ── Build a short fingerprint for deduplication ─────────────────
function makeKey(job) {
  const raw = `${job.title.toLowerCase().slice(0, 40)}|${job.company.toLowerCase().slice(0, 30)}`;
  return crypto.createHash("md5").update(raw).digest("hex").slice(0, 12);
}

// ── Assign a unique ID to every job ─────────────────────────────
function assignIds(jobs) {
  return jobs.map(j => ({ ...j, id: makeKey(j) }));
}

// ── Remove duplicate title+company pairs ────────────────────────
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

// ── Core scoring function ────────────────────────────────────────
//
//  Points breakdown (max 100):
//   • Skill match        : up to 50 pts  (5 pts per matched skill, cap 10 skills)
//   • Job type match     : up to 15 pts  (matches "intern", "fresher", etc.)
//   • Location match     : up to 10 pts  (matches "remote", "bangalore", etc.)
//   • Salary present     : up to 10 pts  (has explicit salary/stipend info)
//   • Platform bonus     :      5 pts    (major platform = slightly more reliable)
//   • Recency bonus      :      5 pts    (posted within last 3 days)
//   • Title exact match  :      5 pts    (title contains a primary skill)
//
function scoreJob(job) {
  const haystack = [
    job.title,
    job.description,
    job.company,
    job.location,
    (job.tags || []).join(" "),
  ].join(" ").toLowerCase();

  let score = 0;

  // 1. Skill match (50 pts max)
  const matched = PROFILE.skills.filter(s =>
    haystack.includes(s.toLowerCase())
  );
  score += Math.min(matched.length * 5, 50);

  // 2. Job type (15 pts)
  if (PROFILE.jobTypeKeywords.some(t => haystack.includes(t))) score += 15;

  // 3. Location (10 pts)
  if (PROFILE.locationKeywords.some(l => haystack.includes(l))) score += 10;

  // 4. Salary present (10 pts)
  const hasSalary = job.salary && job.salary !== "Not specified" && job.salary.length > 3;
  if (hasSalary) score += 10;

  // 5. Major platform bonus (5 pts)
  const majorPlatforms = ["LinkedIn", "Naukri", "Internshala", "Indeed", "Wellfound"];
  if (majorPlatforms.includes(job.platform)) score += 5;

  // 6. Recency bonus (5 pts) — "today", "1 day", "2 day"
  const recent = /today|1 day|2 day|yesterday|just now|hour/i.test(job.postedAgo || "");
  if (recent) score += 5;

  // 7. Title direct skill match (5 pts)
  const titleLow = job.title.toLowerCase();
  const primarySkills = ["react", "next.js", "node.js", "mern", "full stack", "fullstack"];
  if (primarySkills.some(s => titleLow.includes(s))) score += 5;

  return {
    ...job,
    matchScore   : Math.min(score, 100),
    matchedSkills: matched,
  };
}

// ── Filter + sort + cap ──────────────────────────────────────────
function filterAndRank(jobs) {
  const scored = jobs
    .map(scoreJob)
    .filter(j => j.title.length > 3)                        // remove blank titles
    .filter(j => j.matchScore >= PROFILE.minMatchScore)     // minimum score gate
    .sort((a, b) => b.matchScore - a.matchScore)            // best first
    .slice(0, PROFILE.maxJobsPerEmail);                     // cap per email

  logger.info(`🤖 Scoring: ${jobs.length} jobs → ${scored.length} passed (≥${PROFILE.minMatchScore}%)`);
  return scored;
}

module.exports = { makeKey, assignIds, deduplicate, scoreJob, filterAndRank };
