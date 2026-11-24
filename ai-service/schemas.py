# ================================================================
#  ai-service/schemas.py
#  Pydantic schemas for structured extraction and explanations
# ================================================================

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class ExtractedSkills(BaseModel):
    languages: List[str] = Field(default_factory=list, description="Programming languages (e.g. Python, TypeScript, Java)")
    frontend: List[str] = Field(default_factory=list, description="Frontend frameworks and libraries (e.g. React, Next.js, Tailwind)")
    backend: List[str] = Field(default_factory=list, description="Backend frameworks & runtimes (e.g. Node.js, FastAPI, Express)")
    database: List[str] = Field(default_factory=list, description="Databases and caching (e.g. PostgreSQL, Redis, MongoDB, pgvector)")
    devops_cloud: List[str] = Field(default_factory=list, description="Cloud and DevOps (e.g. Docker, AWS, Kubernetes, CI/CD)")
    ai_ml_data: List[str] = Field(default_factory=list, description="AI, ML & NLP tools (e.g. Groq, LangChain, PyTorch, Embeddings)")
    tools_methods: List[str] = Field(default_factory=list, description="Development tools & practices (e.g. Git, REST APIs, GraphQL, Agile)")
    all_skills: List[str] = Field(default_factory=list, description="Aggregated flat list of all identified technical skills")


class ResumeExtractionResult(BaseModel):
    candidate_name: Optional[str] = Field(default="Candidate", description="Detected name of the candidate")
    email: Optional[str] = Field(default=None, description="Candidate contact email")
    phone: Optional[str] = Field(default=None, description="Candidate phone number")
    years_experience: Optional[float] = Field(default=1.0, description="Estimated years of professional/intern experience")
    professional_summary: str = Field(default="", description="High-level 2-3 sentence overview of candidate profile")
    skills: ExtractedSkills = Field(default_factory=ExtractedSkills)
    top_domains: List[str] = Field(default_factory=list, description="Top domains (e.g. Full-Stack Engineering, Generative AI, Cloud Systems)")


class JobListingInput(BaseModel):
    id: str
    title: str
    company: str
    location: str = "Remote"
    salary: Optional[str] = "Not specified"
    description: Optional[str] = ""
    applyLink: Optional[str] = ""
    platform: Optional[str] = "API"


class MatchAndExplainRequest(BaseModel):
    candidate_skills: List[str] = Field(default_factory=list)
    candidate_summary: Optional[str] = ""
    candidate_email: Optional[str] = ""
    jobs: List[JobListingInput]
    top_k: int = 15
    min_score: int = 20


class JobExplanation(BaseModel):
    id: str
    title: str
    company: str
    location: str
    salary: str
    platform: str
    applyLink: str
    description: str
    matchScore: int = Field(description="Hybrid combined match score (0-100)")
    semanticScore: int = Field(description="Vector embedding cosine similarity score (0-100)")
    skillScore: int = Field(description="Exact skill & keyword overlap score (0-100)")
    matchedSkills: List[str] = Field(default_factory=list)
    missingSkills: List[str] = Field(default_factory=list)
    whyThisFitsYou: List[str] = Field(default_factory=list, description="Grounded LLM explanation bullet points")
    verdict: str = Field(default="Strong Match", description="One-line summary verdict from Groq LLM")


class MatchAndExplainResponse(BaseModel):
    success: bool = True
    total_evaluated: int
    ranked_jobs: List[JobExplanation]
    engine: str = "FastAPI + pgvector + Groq LLM (LLaMA-3.3-70B)"
