const express = require("express");
const router = express.Router();
const multer = require("multer");

const upload = multer();

const { runJobSearch } = require("./jobRunner");
const { extractSkillsFromPDF } = require("./resumeParser");
const { PROFILE, updateSkills, updateProfile } = require("./profile");
const { getState } = require("./store");
const { getLogs } = require("./logger");
const { sendEmailAlert } = require("./emailService");

// ── GET PROFILE ──────────────────────────────────────────────────
router.get("/profile", (req, res) => {
  res.json(PROFILE);
});

// ── UPDATE PROFILE ───────────────────────────────────────────────
router.post("/profile", (req, res) => {
  try {
    updateProfile(req.body);
    res.json({ success: true, profile: PROFILE });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET STATE ────────────────────────────────────────────────────
router.get("/state", (req, res) => {
  const state = getState();
  res.json({
    ...state,
    uptime: Math.floor(process.uptime()) + "s",
    nextRun: "Daily 9:00 AM IST",
  });
});

// ── GET LOGS ─────────────────────────────────────────────────────
router.get("/logs", (req, res) => {
  res.json({ logs: getLogs() });
});

// ── TRIGGER TEST EMAIL ───────────────────────────────────────────
router.post("/trigger-test-email", async (req, res) => {
  try {
    const state = getState();
    const jobs = state.latestMatchedJobs || [];
    if (jobs.length === 0) {
      return res.status(400).json({ error: "No matched jobs to send. Please run a job search first." });
    }
    await sendEmailAlert(jobs);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 RUN JOBS
router.get("/run", async (req, res) => {
  try {
    const { keyword, country, type } = req.query;

    const jobs = await runJobSearch({ keyword, country, type });

    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 RESUME UPLOAD
router.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const fileBuffer = req.file.buffer;

    const skills = await extractSkillsFromPDF(fileBuffer);

    updateSkills(skills);

    res.json({
      success: true,
      skills,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;