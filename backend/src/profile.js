// ================================================================
//  src/profile.js
//  ✏️  EDIT THIS FILE to change what jobs you receive alerts for.
// ================================================================

const PROFILE = {
  // ── Personal ─────────────────────────────────────────────────
  name : "Prithviraj Dhavan",
  email: process.env.ALERT_TO,
  phone: process.env.ALERT_PHONE,   // e.g. "+918010725210" for SMS/WhatsApp

  // ── Skills (used for matching & scoring) ─────────────────────
  skills: [
    "Next.js", "React", "React.js", "Node.js", "Express.js",
    "MongoDB", "MERN", "TypeScript", "JavaScript",
    "Tailwind CSS", "Tailwind", "REST API", "RESTful",
    "Docker", "Redis", "Gemini AI", "LLM", "AI",
    "Java", "Git", "GitHub", "Convex", "Clerk",
    "Shadcn", "Bootstrap", "MySQL",
  ],

  // ── Search keywords sent to job platforms ────────────────────
  searchKeywords: [
    "full stack developer intern",
    "MERN stack developer fresher",
    "Next.js developer intern",
    "React Node.js fresher",
    "full stack developer fresher",
    "full stack intern remote",
    "React developer internship",
  ],

  // ── Filters ──────────────────────────────────────────────────
  minMatchScore : 60,   // only alert if AI match score >= this
  maxJobsPerEmail: 15,  // cap jobs per email so it doesn't get too long

  // Salary filters (jobs without salary data are still included)
  minStipend: 10000,    // ₹/month — internships below this are skipped
  minLPA    : 3,        // LPA — full-time below this are skipped

  // ── Job type keywords (for scoring boost) ────────────────────
  jobTypeKeywords: [
    "internship", "intern", "fresher", "junior", "trainee",
    "entry level", "0-1 year", "0-2 year", "graduate",
  ],

  // ── Location preferences (for scoring boost) ─────────────────
  locationKeywords: [
    "remote", "work from home", "wfh", "anywhere",
    "bangalore", "bengaluru", "hyderabad", "pune",
    "chennai", "india",
  ],

  // ── Alert schedule ───────────────────────────────────────────
  // Cron expression (UTC). "30 3 * * *" = 9:00 AM IST daily.
  cronExpression: "30 3 * * *",
};

module.exports = PROFILE;
