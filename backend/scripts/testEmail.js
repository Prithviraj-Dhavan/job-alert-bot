// ================================================================
//  scripts/testEmail.js
//  Run this to verify your Gmail config before deploying.
//  Usage: node scripts/testEmail.js
// ================================================================

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const { verifyEmailConfig, sendEmailAlert } = require("../src/emailService");

const DUMMY = [
  {
    title: "Full Stack Developer Intern (Next.js + AI)",
    company: "Murf AI", location: "Remote", salary: "₹20,000/month",
    platform: "LinkedIn", postedAgo: "1 day ago", matchScore: 94,
    matchedSkills: ["Next.js", "React", "Node.js", "Gemini AI"],
    applyLink: "https://linkedin.com/jobs",
    description: "Build AI-powered features using Next.js, React, Node.js. Bonus for LLM/Gemini experience.",
  },
  {
    title: "MERN Stack Developer – Fresher",
    company: "Softsuave Technologies", location: "Hyderabad (Hybrid)", salary: "₹4 LPA",
    platform: "Naukri", postedAgo: "Today", matchScore: 88,
    matchedSkills: ["React", "Node.js", "Express.js", "MongoDB"],
    applyLink: "https://naukri.com",
    description: "Looking for freshers with strong MERN stack fundamentals. REST API, MongoDB, Express.",
  },
];

async function main() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.error("\n❌  Missing EMAIL_USER or EMAIL_PASS in your .env file.\n");
    process.exit(1);
  }
  console.log("\n🔍  Verifying Gmail credentials...");
  await verifyEmailConfig();
  console.log("📧  Sending test email with 2 dummy jobs...");
  await sendEmailAlert(DUMMY);
  console.log(`\n✅  Test email sent to ${process.env.ALERT_TO}`);
  console.log("    Check your inbox (and spam folder just in case).\n");
}

main().catch(e => { console.error("❌ ", e.message); process.exit(1); });
