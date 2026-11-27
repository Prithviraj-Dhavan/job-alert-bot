# ================================================================
#  ai-service/groq_service.py
#  Groq LLM Integration (LLaMA-3.3-70B / 3.1-8B)
#  Structured Resume Skill Extraction & Grounded Match Explanations
# ================================================================

import os
import json
import logging
from typing import Dict, Any, List
from dotenv import load_dotenv

load_dotenv()

from schemas import ResumeExtractionResult, ExtractedSkills

logger = logging.getLogger("ai_service.groq")

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b")

_client = None

def get_groq_client():
    global _client
    api_key = os.getenv("GROQ_API_KEY", "")
    if not api_key:
        return None
    try:
        if _client is None:
            from groq import Groq
            _client = Groq(api_key=api_key)
            logger.info(f"⚡ Groq SDK client initialized with {os.getenv('GROQ_MODEL', GROQ_MODEL)} ✅")
        return _client
    except Exception as e:
        logger.error(f"Failed to initialize Groq client: {e}")
        return None

# Comprehensive 60+ Technical Skills Taxonomy
SKILL_TAXONOMY = {
    "languages": [
        "python", "javascript", "typescript", "java", "c++", "c#", "go", "golang",
        "rust", "sql", "html", "css", "bash", "php", "ruby", "kotlin", "swift"
    ],
    "frontend": [
        "react", "react.js", "next.js", "nextjs", "vue", "vue.js", "angular",
        "svelte", "tailwindcss", "tailwind", "bootstrap", "redux", "zustand",
        "vite", "webpack", "sass", "material-ui"
    ],
    "backend": [
        "node.js", "nodejs", "express", "express.js", "fastapi", "django", "flask",
        "spring boot", "nest.js", "nestjs", "graphql", "rest api", "grpc", "microservices"
    ],
    "database": [
        "postgresql", "postgres", "pgvector", "mongodb", "mysql", "redis", "sqlite",
        "prisma", "sqlalchemy", "elasticsearch", "cassandra", "supabase", "firebase"
    ],
    "devops_cloud": [
        "docker", "kubernetes", "aws", "amazon web services", "gcp", "google cloud",
        "azure", "ci/cd", "github actions", "terraform", "linux", "nginx", "helm"
    ],
    "ai_ml_data": [
        "groq", "openai", "llama", "langchain", "rag", "embeddings", "vector search",
        "huggingface", "pytorch", "tensorflow", "scikit-learn", "pandas", "numpy", "llm"
    ],
    "tools_methods": [
        "git", "github", "gitlab", "jira", "postman", "agile", "scrum",
        "unit testing", "jest", "pytest", "docker-compose"
    ]
}

def extract_skills_heuristic(text: str) -> ExtractedSkills:
    """Deterministic fallback scanner identifying 60+ technical skills from raw text."""
    lower_text = " " + text.lower() + " "
    res = {k: [] for k in SKILL_TAXONOMY.keys()}
    all_matched = []

    for category, skill_list in SKILL_TAXONOMY.items():
        for skill in skill_list:
            # Word boundary check
            pattern = r"(?:\b|\s)" + re_escape(skill) + r"(?:\b|\s)"
            import re
            if re.search(pattern, lower_text):
                # Format skill nicely (e.g. "React", "Node.js")
                formatted = skill.title() if len(skill) > 4 else skill.upper()
                if skill in ["next.js", "nextjs"]: formatted = "Next.js"
                elif skill in ["node.js", "nodejs"]: formatted = "Node.js"
                elif skill in ["react.js", "react"]: formatted = "React"
                elif skill in ["express.js", "express"]: formatted = "Express.js"
                elif skill in ["postgresql", "postgres"]: formatted = "PostgreSQL"
                elif skill in ["pgvector"]: formatted = "pgvector"
                elif skill in ["fastapi"]: formatted = "FastAPI"
                elif skill in ["graphql"]: formatted = "GraphQL"
                elif skill in ["ci/cd"]: formatted = "CI/CD"
                elif skill in ["rest api"]: formatted = "REST API"

                if formatted not in res[category]:
                    res[category].append(formatted)
                if formatted not in all_matched:
                    all_matched.append(formatted)

    return ExtractedSkills(
        languages=res["languages"],
        frontend=res["frontend"],
        backend=res["backend"],
        database=res["database"],
        devops_cloud=res["devops_cloud"],
        ai_ml_data=res["ai_ml_data"],
        tools_methods=res["tools_methods"],
        all_skills=all_matched
    )

def re_escape(s: str) -> str:
    import re
    return re.escape(s)

def extract_resume_with_groq(resume_text: str) -> ResumeExtractionResult:
    """
    Uses Groq LLM (LLaMA-3.3-70B) to extract skills, experience, and structured summary.
    Falls back gracefully to the 60+ taxonomy parser if Groq key is absent.
    """
    client = get_groq_client()
    heuristic = extract_skills_heuristic(resume_text)

    if not client:
        logger.info("ℹ️ Groq API key not set — using local 60+ skills taxonomy extractor")
        return ResumeExtractionResult(
            candidate_name="Candidate",
            professional_summary=f"Technical candidate with competencies across {len(heuristic.all_skills)} technologies including {', '.join(heuristic.all_skills[:5])}.",
            skills=heuristic,
            top_domains=["Full-Stack Development", "Cloud Systems"]
        )

    try:
        prompt = f"""
You are an expert AI resume parsing engine.
Analyze the following resume text and extract candidate information in strict valid JSON format.
Extract all technical skills into categorized buckets (languages, frontend, backend, database, devops_cloud, ai_ml_data, tools_methods).

Resume text:
\"\"\"
{resume_text[:4000]}
\"\"\"

Respond ONLY with a JSON object matching this schema:
{{
  "candidate_name": "Full Name",
  "email": "candidate@example.com",
  "years_experience": 2.5,
  "professional_summary": "Crisp 2-sentence summary of candidate background and strengths",
  "top_domains": ["Full-Stack", "Backend Engineering", "AI Systems"],
  "skills": {{
    "languages": ["Python", "TypeScript", ...],
    "frontend": ["React", "Next.js", ...],
    "backend": ["FastAPI", "Node.js", ...],
    "database": ["PostgreSQL", "pgvector", ...],
    "devops_cloud": ["Docker", "AWS", ...],
    "ai_ml_data": ["Groq", "RAG", "Embeddings", ...],
    "tools_methods": ["Git", "REST APIs", ...]
  }}
}}
"""
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.1,
            max_tokens=1000
        )

        content = response.choices[0].message.content
        data = json.loads(content)

        skills_dict = data.get("skills", {})
        all_skills = []
        for v in skills_dict.values():
            if isinstance(v, list):
                all_skills.extend(v)

        # Merge with heuristic to guarantee complete coverage
        merged_all = list(dict.fromkeys(all_skills + heuristic.all_skills))

        skills_obj = ExtractedSkills(
            languages=skills_dict.get("languages", heuristic.languages),
            frontend=skills_dict.get("frontend", heuristic.frontend),
            backend=skills_dict.get("backend", heuristic.backend),
            database=skills_dict.get("database", heuristic.database),
            devops_cloud=skills_dict.get("devops_cloud", heuristic.devops_cloud),
            ai_ml_data=skills_dict.get("ai_ml_data", heuristic.ai_ml_data),
            tools_methods=skills_dict.get("tools_methods", heuristic.tools_methods),
            all_skills=merged_all
        )

        return ResumeExtractionResult(
            candidate_name=data.get("candidate_name") or "Candidate",
            email=data.get("email"),
            years_experience=float(data.get("years_experience", 1.5)),
            professional_summary=data.get("professional_summary") or "Engineered full-stack solutions and software systems.",
            skills=skills_obj,
            top_domains=data.get("top_domains", ["Full-Stack Engineering"])
        )

    except Exception as e:
        logger.error(f"Groq resume extraction failed: {e}. Falling back to heuristic.")
        return ResumeExtractionResult(
            candidate_name="Candidate",
            professional_summary="Technical candidate profile.",
            skills=heuristic,
            top_domains=["Software Engineering"]
        )

def explain_match_with_groq(candidate_skills: List[str], candidate_summary: str, job: Dict[str, Any]) -> Dict[str, Any]:
    """
    Uses Groq LLM (LLaMA-3.3-70B) to generate grounded 'Why this fits you' bullet points
    connecting candidate resume skills directly to job requirements.
    """
    client = get_groq_client()
    job_title = job.get("title", "")
    job_desc = job.get("description", "")
    job_company = job.get("company", "")

    # Identify overlapping skills
    desc_lower = (job_title + " " + job_desc).lower()
    matched = [s for s in candidate_skills if s.lower() in desc_lower]
    missing = [s for s in ["Docker", "Kubernetes", "AWS", "GraphQL", "Python", "TypeScript"] if s.lower() in desc_lower and s not in matched]

    if not client:
        # Grounded rule-based explanation if Groq key not configured
        bullets = []
        if matched:
            bullets.append(f"Strong alignment with target stack: Direct experience in {', '.join(matched[:4])}.")
        bullets.append(f"Role match: Your background aligns with {job_title} requirements at {job_company}.")
        if "remote" in (job.get("location", "")).lower():
            bullets.append("Format fit: Matches your preferred remote working criteria.")

        return {
            "why_this_fits_you": bullets[:3],
            "verdict": f"Top Match: Covers {len(matched)} primary stack requirements",
            "matched_skills": matched,
            "missing_skills": missing[:3]
        }

    try:
        prompt = f"""
You are an expert AI talent recruiter.
Explain why this job matches the candidate's background.

Candidate Summary: {candidate_summary or 'Full-Stack Developer'}
Candidate Verified Skills: {', '.join(candidate_skills[:20])}

Target Job Posting:
Title: {job_title} at {job_company}
Location: {job.get('location')}
Description: {job_desc[:1200]}

Generate:
1. 2 to 3 grounded, concise bullet points explicitly citing matching tools/skills between candidate and job.
2. A single crisp verdict phrase (e.g. "Excellent Match: Strong Node.js & React architecture overlap").

Respond ONLY in strict JSON:
{{
  "why_this_fits_you": [
    "Bullet 1...",
    "Bullet 2..."
  ],
  "verdict": "Verdict phrase"
}}
"""
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"},
            temperature=0.2,
            max_tokens=300
        )

        data = json.loads(response.choices[0].message.content)
        return {
            "why_this_fits_you": data.get("why_this_fits_you", []),
            "verdict": data.get("verdict", "Strong Technical Fit"),
            "matched_skills": matched,
            "missing_skills": missing[:3]
        }
    except Exception as e:
        logger.error(f"Groq match explanation error: {e}")
        return {
            "why_this_fits_you": [
                f"Core tech stack match in {', '.join(matched[:3]) or 'software engineering'}.",
                f"Position profile fits your experience level for {job_title}."
            ],
            "verdict": "Qualified Match",
            "matched_skills": matched,
            "missing_skills": missing[:3]
        }
