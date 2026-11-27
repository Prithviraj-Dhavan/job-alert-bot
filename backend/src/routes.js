// ================================================================
//  src/routes.js
//  API routes for multi-user profiles, JWT authentication, & alerts
// ================================================================

const express = require("express");
const router = express.Router();
const multer = require("multer");

const upload = multer();

const { runJobSearch } = require("./jobRunner");
const { extractSkillsFromPDF } = require("./resumeParser");
const { extractResumeViaAI, isAiServiceHealthy } = require("./aiClient");
const {
  getAllUsers,
  getUserByEmail,
  getActiveUser,
  setActiveUserEmail,
  saveOrUpdateUser,
  registerUser,
  authenticateUser,
  sanitizeUser,
} = require("./userStore");
const { generateToken, requireAuth, optionalAuth } = require("./auth");
const { updateSkills } = require("./profile");
const { getState } = require("./store");
const { getLogs } = require("./logger");
const { sendEmailAlert, sendWelcomeEmail } = require("./emailService");
const logger = require("./logger");

// ── AUTHENTICATION ROUTES ────────────────────────────────────────

// Register new user with email & password
router.post("/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const user = await registerUser({ email, password, name });
    const token = generateToken(user);

    // Send welcome email (non-blocking — registration succeeds regardless)
    sendWelcomeEmail(user).catch((err) =>
      logger.warn(`[Auth] Welcome email failed for ${email}: ${err.message}`)
    );

    res.status(201).json({
      success: true,
      message: `Welcome, ${user.name}! Your account has been created.`,
      token,
      user,
    });
  } catch (err) {
    logger.warn(`[Auth] Registration error: ${err.message}`);
    res.status(400).json({ error: err.message });
  }
});

// Login existing user
router.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await authenticateUser({ email, password });
    const token = generateToken(user);
    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user,
    });
  } catch (err) {
    logger.warn(`[Auth] Login error: ${err.message}`);
    res.status(401).json({ error: err.message });
  }
});

// Verify current session / token
router.get("/auth/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

// ── GET PROFILE ──────────────────────────────────────────────────
router.get("/profile", optionalAuth, (req, res) => {
  try {
    // If authenticated via JWT, strictly return the authenticated user's profile
    if (req.user) {
      return res.json(req.user);
    }

    const { email } = req.query;
    if (email) {
      const user = getUserByEmail(email);
      if (user) {
        return res.json(sanitizeUser(user));
      }
    }
    const active = getActiveUser();
    res.json(sanitizeUser(active));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── UPDATE / CREATE PROFILE ──────────────────────────────────────
router.post("/profile", optionalAuth, (req, res) => {
  try {
    // If authenticated, lock target email to the authenticated user's email
    const targetEmail = req.user?.email || req.body?.email;

    if (!targetEmail || !String(targetEmail).trim()) {
      return res.status(400).json({
        error: "Destination email address is required to configure alert delivery."
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(targetEmail).trim())) {
      return res.status(400).json({
        error: `"${targetEmail}" is not a valid email address.`
      });
    }

    const payload = {
      ...req.body,
      email: targetEmail,
    };

    const saved = saveOrUpdateUser(payload);
    res.json({ success: true, profile: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET ALL REGISTERED SUBSCRIBERS ───────────────────────────────
router.get("/users", optionalAuth, (req, res) => {
  try {
    const users = getAllUsers();
    res.json({
      success: true,
      count: users.length,
      users: users.map(u => ({
        name: u.name,
        email: u.email,
        alertTime: u.alertTime,
        timezone: u.timezone,
        alertsEnabled: u.alertsEnabled,
        skillsCount: (u.skills || []).length,
        lastAlertSentDate: u.lastAlertSentDate,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SWITCH ACTIVE USER ───────────────────────────────────────────
router.post("/select-user", (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email is required to switch user" });
    }
    setActiveUserEmail(email);
    const active = getActiveUser();
    res.json({ success: true, activeProfile: sanitizeUser(active) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET STATE ────────────────────────────────────────────────────
router.get("/state", optionalAuth, async (req, res) => {
  const state = getState();
  const active = req.user || getActiveUser();
  const users = getAllUsers();
  const aiOnline = await isAiServiceHealthy();

  res.json({
    ...state,
    uptime: Math.floor(process.uptime()) + "s",
    subscribersCount: users.length,
    activeEmail: active.email || "",
    aiEngineActive: aiOnline,
    aiEngineLabel: aiOnline ? "FastAPI + pgvector + Groq (Active)" : "Local Heuristic Engine",
    nextRun: `Daily at ${active.alertTime || "09:00"} (${active.timezone || "IST"})`,
  });
});

// ── GET LOGS ─────────────────────────────────────────────────────
router.get("/logs", (req, res) => {
  res.json({ logs: getLogs() });
});

// ── TRIGGER TEST EMAIL ───────────────────────────────────────────
router.post("/trigger-test-email", optionalAuth, async (req, res) => {
  try {
    const targetEmail = req.user?.email || req.body?.email || req.query?.email;
    const targetUser = targetEmail ? (getUserByEmail(targetEmail) || { email: targetEmail }) : getActiveUser();

    if (!targetUser || !targetUser.email) {
      return res.status(400).json({
        error: "Please set your alert email address in the Profile tab first."
      });
    }

    const state = getState();
    let jobs = state.latestMatchedJobs || [];

    // If no jobs cached yet, run a live search to get fresh jobs for the test
    if (jobs.length === 0) {
      logger.info("[TestEmail] No cached jobs found; running live search first...");
      jobs = await runJobSearch({}, targetUser, { sendEmail: false });
    }

    if (jobs.length === 0) {
      return res.status(400).json({
        error: "No job matches found from API providers. Try adjusting your matching filters."
      });
    }

    await sendEmailAlert(jobs, targetUser);
    res.json({
      success: true,
      message: `Test job digest sent to ${targetUser.email}`,
      sentTo: targetUser.email,
      jobsSent: jobs.length,
    });
  } catch (err) {
    logger.error("Test email trigger failed:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── RUN JOBS / TRIGGER LIVE HUNT ─────────────────────────────────
router.get("/run", optionalAuth, async (req, res) => {
  try {
    const { keyword, country, type } = req.query;
    const email = req.user?.email || req.query?.email;
    const targetUser = email ? (getUserByEmail(email) || { ...getActiveUser(), email }) : getActiveUser();

    // Default: send alert email on manual run only if user email is valid and sendEmail is not explicitly false
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const hasValidEmail = Boolean(targetUser?.email && emailRegex.test(targetUser.email));
    const shouldSendEmail = req.query.sendEmail === "false" ? false : hasValidEmail;

    const jobs = await runJobSearch(
      { keyword, country, type },
      targetUser,
      { sendEmail: shouldSendEmail }
    );

    res.json({
      success: true,
      jobs,
      recipient: targetUser?.email || null,
      emailSent: shouldSendEmail && jobs.length > 0,
    });
  } catch (err) {
    logger.error("Run jobs endpoint failed:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// ── ACTIVATE / START TRACKING ────────────────────────────────────
router.post("/start", optionalAuth, async (req, res) => {
  try {
    const targetEmail = req.user?.email || req.body?.email || getActiveUser()?.email;

    if (!targetEmail) {
      return res.status(400).json({ error: "Email is required to activate tracking" });
    }

    const updated = saveOrUpdateUser({
      ...req.body,
      email: targetEmail,
      alertsEnabled: true,
      alertTime: req.body.alertTime || "09:00",
      timezone: req.body.timezone || "Asia/Kolkata",
    });

    res.json({
      success: true,
      message: `Automated job alert tracking active for ${updated.email}! Digest will be sent sharp at ${updated.alertTime} (${updated.timezone}).`,
      profile: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── RESUME UPLOAD ────────────────────────────────────────────────
router.post("/upload-resume", upload.single("resume"), optionalAuth, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No resume PDF file uploaded" });
    }
    const fileBuffer = req.file.buffer;
    let skills = [];
    let aiData = null;

    // 1. Try FastAPI AI Service for 60+ skills structured extraction
    const aiResult = await extractResumeViaAI(fileBuffer, req.file.originalname || "resume.pdf");
    if (aiResult && aiResult.skills && (aiResult.skills.all_skills || []).length > 0) {
      skills = aiResult.skills.all_skills;
      aiData = aiResult;
    } else {
      // 2. Fallback to local regex-based PDF parser
      skills = await extractSkillsFromPDF(fileBuffer);
    }

    const targetEmail = req.user?.email || req.body?.email;
    const updated = updateSkills(skills, targetEmail);

    if (aiData?.professional_summary) {
      saveOrUpdateUser({
        email: updated.email,
        summary: aiData.professional_summary,
        name: (aiData.candidate_name && aiData.candidate_name !== "Candidate") ? aiData.candidate_name : updated.name,
      });
    }

    res.json({
      success: true,
      skills,
      aiData,
      source: aiData ? "FastAPI + Groq (Structured Output)" : "Local Heuristic Engine",
    });
  } catch (err) {
    logger.error("Resume parsing failed:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
