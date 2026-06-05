let PROFILE = {
  name: "Prithviraj Dhavan",
  email: process.env.ALERT_TO,

  skills: [], // will be filled dynamically

  minMatchScore: 5,
  maxJobsPerEmail: 15,

  jobTypeKeywords: ["intern", "internship", "fresher"],
  locationKeywords: ["remote", "india"],
};

// 🔥 UPDATE SKILLS FROM RESUME
function updateSkills(newSkills) {
  PROFILE.skills = newSkills;
  console.log("✅ Skills updated from resume:", newSkills);
}

module.exports = { PROFILE, updateSkills };