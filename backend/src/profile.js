const fs = require("fs");
const path = require("path");

const FILE_PATH = path.join(__dirname, "profile.json");

let PROFILE = {
  name: "Prithviraj Dhavan",
  email: process.env.ALERT_TO || "",
  skills: [],
  minMatchScore: 20,
  maxJobsPerEmail: 15,
  jobTypeKeywords: ["intern", "internship", "fresher"],
  locationKeywords: ["remote", "india"],
};

// Load saved profile if exists
if (fs.existsSync(FILE_PATH)) {
  try {
    const data = JSON.parse(fs.readFileSync(FILE_PATH, "utf8"));
    PROFILE = { ...PROFILE, ...data };
    console.log("✅ Loaded profile from disk");
  } catch (err) {
    console.error("❌ Failed to load profile:", err.message);
  }
}

function saveProfileToDisk() {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(PROFILE, null, 2), "utf8");
    console.log("💾 Saved profile to disk");
  } catch (err) {
    console.error("❌ Failed to save profile:", err.message);
  }
}

// 🔥 UPDATE SKILLS FROM RESUME
function updateSkills(newSkills) {
  PROFILE.skills = newSkills;
  console.log("✅ Skills updated from resume:", newSkills);
  saveProfileToDisk();
}

function updateProfile(newData) {
  Object.assign(PROFILE, newData);
  console.log("✅ Profile updated:", PROFILE);
  saveProfileToDisk();
}

module.exports = { PROFILE, updateSkills, updateProfile };