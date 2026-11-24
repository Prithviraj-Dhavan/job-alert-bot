// ================================================================
//  src/aiClient.js
//  Node.js client for FastAPI AI Microservice (Groq LLM + pgvector)
// ================================================================

const axios = require("axios");
const FormData = require("form-data");
const logger = require("./logger");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Check if AI Microservice is alive
async function isAiServiceHealthy() {
  try {
    const res = await axios.get(`${AI_SERVICE_URL}/ai/health`, { timeout: 2000 });
    return res.data?.status === "ok";
  } catch (err) {
    return false;
  }
}

// ── AI Resume Skill Extraction (PDF & 60+ Skills) ────────────────
async function extractResumeViaAI(fileBuffer, originalName = "resume.pdf") {
  try {
    const form = new FormData();
    form.append("file", fileBuffer, {
      filename: originalName,
      contentType: "application/pdf",
    });

    logger.info(`🤖 Routing resume extraction to FastAPI AI service (${AI_SERVICE_URL})...`);
    const res = await axios.post(`${AI_SERVICE_URL}/ai/extract-resume`, form, {
      headers: form.getHeaders(),
      timeout: 15000,
    });

    logger.info(`✨ AI Service extracted ${res.data?.skills?.all_skills?.length || 0} skills with structured schema`);
    return res.data;
  } catch (err) {
    logger.warn(`⚠️ AI Service extraction failed (${err.message}). Falling back to local PDF extractor.`);
    return null;
  }
}

// ── Hybrid Retrieval & Groq LLM RAG Explanations ─────────────────
async function matchAndExplainViaAI(candidateProfile, jobs, options = {}) {
  try {
    const payload = {
      candidate_skills: candidateProfile.skills || [],
      candidate_summary: candidateProfile.summary || candidateProfile.professional_summary || "",
      candidate_email: candidateProfile.email || "",
      jobs: jobs.map(j => ({
        id: String(j.id),
        title: j.title || "Software Engineer",
        company: j.company || "Company",
        location: j.location || "Remote",
        salary: j.salary || "Not specified",
        description: j.description || "",
        applyLink: j.applyLink || "",
        platform: j.platform || "API",
      })),
      min_score: candidateProfile.minMatchScore || 20,
      top_k: candidateProfile.maxJobsPerEmail || 15,
    };

    logger.info(`🧠 Requesting hybrid vector search & Groq explanations for ${jobs.length} jobs...`);
    const res = await axios.post(`${AI_SERVICE_URL}/ai/match-and-explain`, payload, {
      timeout: 20000,
    });

    if (res.data && Array.isArray(res.data.ranked_jobs)) {
      logger.info(`🎯 Received ${res.data.ranked_jobs.length} hybrid-ranked jobs with Groq explanations`);
      return res.data.ranked_jobs;
    }
    return null;
  } catch (err) {
    logger.warn(`⚠️ AI Service match-and-explain failed (${err.message}). Falling back to local scorer.`);
    return null;
  }
}

module.exports = {
  isAiServiceHealthy,
  extractResumeViaAI,
  matchAndExplainViaAI,
};
