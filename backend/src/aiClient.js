// ================================================================
//  src/aiClient.js
//  Node.js client for AI Services (Groq LLM + FastAPI + pgvector)
// ================================================================

const axios = require("axios");
const FormData = require("form-data");
const logger = require("./logger");
const { filterAndRank } = require("./scorer");
const { extractRawTextFromPDF } = require("./resumeParser");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Check if FastAPI AI Microservice is alive
async function isAiServiceHealthy() {
  try {
    const res = await axios.get(`${AI_SERVICE_URL}/ai/health`, { timeout: 2000 });
    return res.data?.status === "ok";
  } catch (err) {
    return false;
  }
}

// ── Direct Groq Cloud AI Resume Skill Extraction (Node.js fallback) ──
async function extractResumeWithGroqDirect(rawText) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || !rawText || !rawText.trim()) return null;
  const model = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";

  try {
    const prompt = `You are an expert AI resume parsing engine.
Analyze the following resume text and extract candidate information in strict valid JSON format.
Extract all technical skills into categorized buckets and provide an all_skills array.

Resume text:
"""
${rawText.slice(0, 4000)}
"""

Respond ONLY with a JSON object matching this schema:
{
  "candidate_name": "Full Name",
  "email": "candidate@example.com",
  "years_experience": 2.5,
  "professional_summary": "Crisp 2-sentence summary of candidate background and strengths",
  "top_domains": ["Full-Stack", "Backend Engineering", "AI Systems"],
  "skills": {
    "all_skills": ["Python", "React", "Node.js", "Docker", "PostgreSQL"],
    "languages": ["Python", "TypeScript"],
    "frontend": ["React", "Next.js"],
    "backend": ["FastAPI", "Node.js"],
    "database": ["PostgreSQL"],
    "devops_cloud": ["Docker"],
    "ai_ml_data": ["Groq"],
    "tools_methods": ["Git"]
  }
}`;

    const res = await axios.post("https://api.groq.com/openai/v1/chat/completions", {
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 1000
    }, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      timeout: 12000
    });

    const parsed = JSON.parse(res.data.choices[0].message.content);
    if (!parsed.skills) parsed.skills = {};
    if (!Array.isArray(parsed.skills.all_skills) || parsed.skills.all_skills.length === 0) {
      const collected = [];
      for (const [k, v] of Object.entries(parsed.skills)) {
        if (Array.isArray(v)) collected.push(...v);
      }
      parsed.skills.all_skills = [...new Set(collected)];
    }
    parsed.source = `Groq Cloud AI (${model})`;
    return parsed;
  } catch (err) {
    logger.warn(`Direct Groq resume extraction failed (${err.message})`);
    return null;
  }
}

// ── AI Resume Skill Extraction (FastAPI + Direct Groq fallback) ────
async function extractResumeViaAI(fileBuffer, originalName = "resume.pdf") {
  // Step 1: Try FastAPI AI microservice (if running on port 8000)
  try {
    const form = new FormData();
    form.append("file", fileBuffer, {
      filename: originalName,
      contentType: "application/pdf",
    });

    logger.info(`🤖 Routing resume extraction to FastAPI AI service (${AI_SERVICE_URL})...`);
    const res = await axios.post(`${AI_SERVICE_URL}/ai/extract-resume`, form, {
      headers: form.getHeaders(),
      timeout: 8000,
    });

    if (res.data?.skills?.all_skills?.length > 0) {
      logger.info(`✨ AI Service extracted ${res.data.skills.all_skills.length} skills with structured schema`);
      res.data.source = "FastAPI + pgvector + Groq";
      return res.data;
    }
  } catch (err) {
    logger.warn(`FastAPI AI Service unavailable (${err.message}). Trying Direct Groq LLM extraction...`);
  }

  // Step 2: Direct Groq Cloud AI fallback (Node.js -> Groq)
  try {
    const rawText = await extractRawTextFromPDF(fileBuffer);
    if (rawText && rawText.trim().length > 0) {
      const groqResult = await extractResumeWithGroqDirect(rawText);
      if (groqResult && groqResult.skills?.all_skills?.length > 0) {
        logger.info(`⚡ Direct Groq LLM extracted ${groqResult.skills.all_skills.length} skills for ${groqResult.candidate_name || "Candidate"}`);
        return groqResult;
      }
    }
  } catch (err) {
    logger.warn(`Direct Groq extraction failed: ${err.message}`);
  }

  return null;
}

// ── Direct Groq LLM Grounded Explanation ────────────────────────
async function explainWithGroqDirect(candidateSkills, candidateSummary, job) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";

  try {
    const cleanDesc = (job.description || "").replace(/<[^>]*>?/gm, " ").slice(0, 800);
    const prompt = `Candidate Verified Skills: ${(candidateSkills || []).slice(0, 15).join(", ")}
Candidate Summary: ${candidateSummary || "Software Engineer"}
Target Job: ${job.title} at ${job.company} (${job.location})
Description snippet: ${cleanDesc}

You are an expert AI talent recruiter. Explain why this job matches the candidate in 2 concise, professional bullet points.
Output strictly valid JSON with this format:
{
  "why_this_fits_you": ["bullet point 1", "bullet point 2"]
}`;

    const res = await axios.post("https://api.groq.com/openai/v1/chat/completions", {
      model,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.2,
      max_tokens: 300
    }, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      timeout: 10000
    });

    const parsed = JSON.parse(res.data.choices[0].message.content);
    return parsed.why_this_fits_you || null;
  } catch (err) {
    logger.warn(`Direct Groq explanation failed (${err.message}) for ${job.title}`);
    return null;
  }
}

// ── Hybrid Retrieval & Groq LLM RAG Explanations ─────────────────
async function matchAndExplainViaAI(candidateProfile, jobs, options = {}) {
  // 1. First, attempt FastAPI AI Microservice if running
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

    logger.info(`🧠 Checking FastAPI AI microservice for ${jobs.length} jobs...`);
    const res = await axios.post(`${AI_SERVICE_URL}/ai/match-and-explain`, payload, {
      timeout: 6000,
    });

    if (res.data && Array.isArray(res.data.ranked_jobs) && res.data.ranked_jobs.length > 0) {
      logger.info(`🎯 Received ${res.data.ranked_jobs.length} hybrid-ranked jobs via FastAPI`);
      return res.data.ranked_jobs;
    }
  } catch (err) {
    logger.info(`ℹ️ FastAPI service offline or timed out (${err.message}). Checking direct Groq engine...`);
  }

  // 2. Direct Groq LLM fallback if GROQ_API_KEY is configured
  if (process.env.GROQ_API_KEY) {
    try {
      logger.info(`⚡ Utilizing direct Groq LLaMA/Qwen LLM for match explanations...`);
      const ranked = filterAndRank(jobs, candidateProfile);
      const topJobs = ranked.slice(0, 5);

      const candidateSkills = candidateProfile.skills || [];
      const candidateSummary = candidateProfile.summary || "";

      // Fetch grounded explanations in parallel for top qualifying matches
      const explanationPromises = topJobs.map(job =>
        explainWithGroqDirect(candidateSkills, candidateSummary, job)
      );
      const explanations = await Promise.all(explanationPromises);

      // Attach Groq explanations to the top jobs
      topJobs.forEach((job, idx) => {
        if (explanations[idx] && explanations[idx].length > 0) {
          job.whyThisFitsYou = explanations[idx];
          job.verdict = `Groq LLM Verified Fit (${job.matchedSkills?.length || 0} overlapping skills)`;
        } else {
          job.whyThisFitsYou = [
            `Strong alignment with your profile: ${job.matchedSkills?.join(", ") || "General stack"}.`,
            `Role matches your target seniority and location criteria.`
          ];
        }
      });

      return ranked;
    } catch (groqErr) {
      logger.warn(`Direct Groq processing encountered error: ${groqErr.message}`);
    }
  }

  return null;
}

module.exports = {
  isAiServiceHealthy,
  extractResumeViaAI,
  matchAndExplainViaAI,
};
