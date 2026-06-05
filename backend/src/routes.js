const express = require("express");
const router = express.Router();
const multer = require("multer");

const upload = multer();

const { runJobSearch } = require("./jobRunner");
const { extractSkillsFromPDF } = require("./resumeParser");
const { updateSkills } = require("./profile");

// 🔥 RUN JOBS
router.get("/run", async (req, res) => {
  try {
    const { keyword, country, type } = req.query;

    await runJobSearch({ keyword, country, type });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔥 RESUME UPLOAD
router.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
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