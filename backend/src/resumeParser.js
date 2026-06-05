const pdfParse = require("pdf-parse"); // ✅ CORRECT

async function extractSkillsFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);

    const text = data.text.toLowerCase();

    const skillsList = [
      "react", "node", "mongodb", "express",
      "javascript", "typescript", "next", "html", "css",
      "java", "python", "docker", "git"
    ];

    const foundSkills = skillsList.filter(skill =>
      text.includes(skill)
    );

    return foundSkills;

  } catch (err) {
    console.error("Resume parse error:", err);
    return [];
  }
}

module.exports = { extractSkillsFromPDF };