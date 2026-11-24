# ================================================================
#  ai-service/main.py
#  JobPulse AI Microservice — FastAPI, Groq LLM, pgvector
# ================================================================

import os
import io
import logging
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pypdf import PdfReader
from dotenv import load_dotenv

load_dotenv()

from schemas import (
    ResumeExtractionResult,
    MatchAndExplainRequest,
    MatchAndExplainResponse,
    JobExplanation,
)
from embeddings import generate_embedding, cosine_similarity, VECTOR_DIM
from db import init_db, upsert_job, vector_search, get_connection
from groq_service import (
    extract_resume_with_groq,
    explain_match_with_groq,
    get_groq_client,
    GROQ_MODEL
)

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] [%(levelname)s] %(message)s")
logger = logging.getLogger("ai_service")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Starting JobPulse AI Microservice...")
    init_db()
    client = get_groq_client()
    if client:
        logger.info(f"⚡ Groq LLM ready using model: {GROQ_MODEL}")
    else:
        logger.info("ℹ️ Groq API key not provided — running with high-performance local AI fallbacks.")
    yield
    logger.info("🛑 Shutting down JobPulse AI Microservice.")

app = FastAPI(
    title="JobPulse AI Engine",
    description="FastAPI service for PDF skill extraction (60+ skills), pgvector hybrid retrieval, and Groq LLM RAG explanations",
    version="3.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Health Check ─────────────────────────────────────────────────
@app.get("/ai/health")
def health_check():
    conn = get_connection()
    groq_active = bool(get_groq_client())
    return {
        "status": "ok",
        "service": "JobPulse AI Engine (FastAPI)",
        "vector_dimensions": VECTOR_DIM,
        "database": "Cloud PostgreSQL (pgvector)" if conn else "In-Memory Vector Engine",
        "llm_engine": f"Groq {GROQ_MODEL}" if groq_active else "Local Grounded Engine",
        "groq_active": groq_active,
        "postgres_connected": bool(conn)
    }

# ── Resume Skill Extraction (PDF & Schema-Validated) ─────────────
@app.post("/ai/extract-resume", response_model=ResumeExtractionResult)
async def extract_resume(
    file: Optional[UploadFile] = File(None),
    raw_text: Optional[str] = Form(None)
):
    text_content = ""

    if file:
        try:
            content = await file.read()
            reader = PdfReader(io.BytesIO(content))
            extracted_pages = []
            for page in reader.pages:
                txt = page.extract_text()
                if txt:
                    extracted_pages.append(txt)
            text_content = "\n".join(extracted_pages)
            logger.info(f"📄 Extracted {len(text_content)} characters from PDF: {file.filename}")
        except Exception as e:
            logger.error(f"Error parsing PDF: {e}")
            raise HTTPException(status_code=400, detail=f"Failed to parse resume PDF: {str(e)}")
    elif raw_text:
        text_content = raw_text
    else:
        raise HTTPException(status_code=400, detail="Either a PDF resume file or raw_text must be provided.")

    if not text_content.strip():
        raise HTTPException(status_code=400, detail="The resume document contains no readable text.")

    result = extract_resume_with_groq(text_content)
    logger.info(f"✅ Extracted {len(result.skills.all_skills)} skills for {result.candidate_name}")
    return result

# ── Generate Semantic Embeddings ─────────────────────────────────
class EmbedRequest(BaseModel):
    text: str

@app.post("/ai/embed")
def embed_text(req: EmbedRequest):
    vec = generate_embedding(req.text)
    return {
        "dim": len(vec),
        "embedding": vec
    }

# ── Hybrid Retrieval & Groq LLM Explanation Pipeline ─────────────
@app.post("/ai/match-and-explain", response_model=MatchAndExplainResponse)
def match_and_explain(req: MatchAndExplainRequest):
    """
    Executes the full hybrid pipeline:
    1. Embeds candidate resume profile into 384-dim semantic space.
    2. Embeds incoming job listings and stores them in Cloud PostgreSQL with pgvector.
    3. Calculates semantic similarity (vector distance) + skill overlap score.
    4. Reranks jobs by hybrid score.
    5. Calls Groq LLM to generate grounded 'Why this fits you' bullets for top matches.
    """
    candidate_skills = req.candidate_skills or []
    candidate_summary = req.candidate_summary or "Full-stack developer"
    profile_text = f"{candidate_summary} {' '.join(candidate_skills)}"
    candidate_vec = generate_embedding(profile_text)

    scored_jobs = []

    for job in req.jobs:
        job_dict = job.model_dump()
        job_text = f"{job.title} {job.company} {job.location} {job.description or ''}"
        job_vec = generate_embedding(job_text)

        # Store in pgvector / database
        upsert_job(job_dict, job_vec)

        # 1. Semantic Similarity via Cosine Distance (0 - 100)
        sem_sim = cosine_similarity(candidate_vec, job_vec)
        semantic_score = int(round(sem_sim * 100))

        # 2. Skill-Score Overlap (0 - 100)
        desc_lower = job_text.lower()
        matched = [s for s in candidate_skills if s.lower() in desc_lower]
        missing = [s for s in ["Docker", "Kubernetes", "AWS", "FastAPI", "React", "PostgreSQL", "Groq"] if s.lower() in desc_lower and s not in matched]

        # Skill score: 12 points per matching skill, max 50 + location bonus
        skill_score = min(len(matched) * 12, 50)
        if "remote" in job.location.lower():
            skill_score += 15
        if any(term in job.title.lower() for term in ["intern", "fresher", "junior", "engineer", "developer"]):
            skill_score += 15

        # 3. Hybrid Rerank: 50% Vector Semantic Similarity + 50% Skill/Rule Score
        hybrid_score = int(round((0.5 * semantic_score) + (0.5 * skill_score)))
        hybrid_score = min(max(hybrid_score, 0), 100)

        scored_jobs.append({
            "job": job_dict,
            "hybrid_score": hybrid_score,
            "semantic_score": semantic_score,
            "skill_score": skill_score,
            "matched_skills": matched,
            "missing_skills": missing[:3]
        })

    # Filter by min_score and rank descending
    qualifying = [item for item in scored_jobs if item["hybrid_score"] >= req.min_score]
    qualifying.sort(key=lambda x: x["hybrid_score"], reverse=True)
    top_candidates = qualifying[:req.top_k]

    # 4. Generate Grounded Groq LLM Explanations for top qualifying jobs
    ranked_explanations = []
    for item in top_candidates:
        job_data = item["job"]
        explanation = explain_match_with_groq(candidate_skills, candidate_summary, job_data)

        ranked_explanations.append(JobExplanation(
            id=job_data["id"],
            title=job_data["title"],
            company=job_data["company"],
            location=job_data.get("location", "Remote"),
            salary=job_data.get("salary") or "Not specified",
            platform=job_data.get("platform", "API"),
            applyLink=job_data.get("applyLink", ""),
            description=job_data.get("description", ""),
            matchScore=item["hybrid_score"],
            semanticScore=item["semantic_score"],
            skillScore=item["skill_score"],
            matchedSkills=item["matched_skills"],
            missingSkills=item["missing_skills"],
            whyThisFitsYou=explanation.get("why_this_fits_you", []),
            verdict=explanation.get("verdict", "Strong Match")
        ))

    logger.info(f"🎯 Hybrid pipeline evaluated {len(req.jobs)} jobs → {len(ranked_explanations)} ranked with Groq explanations")

    return MatchAndExplainResponse(
        total_evaluated=len(req.jobs),
        ranked_jobs=ranked_explanations,
        engine="FastAPI + pgvector + Groq (LLaMA-3.3-70B)"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
