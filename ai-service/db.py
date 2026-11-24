# ================================================================
#  ai-service/db.py
#  Cloud PostgreSQL + pgvector connection manager & vector store
# ================================================================

import os
import json
import logging
from typing import List, Dict, Any, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from pgvector.psycopg2 import register_vector
from embeddings import cosine_similarity, VECTOR_DIM

logger = logging.getLogger("ai_service.db")

DATABASE_URL = os.getenv("DATABASE_URL", "")

_conn = None
_in_memory_jobs: Dict[str, Dict[str, Any]] = {}
_in_memory_profiles: Dict[str, Dict[str, Any]] = {}

def get_connection():
    """Returns active PostgreSQL connection or None if unconfigured."""
    global _conn
    if not DATABASE_URL or not DATABASE_URL.startswith("postgres"):
        return None

    try:
        if _conn is None or _conn.closed:
            _conn = psycopg2.connect(DATABASE_URL)
            _conn.autocommit = True
            register_vector(_conn)
            logger.info("🐘 Connected to Cloud PostgreSQL with pgvector ✅")
        return _conn
    except Exception as e:
        logger.warning(f"⚠️ Cloud PostgreSQL connection failed: {e}. Falling back to in-memory vector storage.")
        return None

def init_db():
    """Initializes tables and registers pgvector extension if PostgreSQL is connected."""
    conn = get_connection()
    if not conn:
        logger.info("ℹ️ Using in-memory vector store (Configure DATABASE_URL for Cloud Postgres).")
        return False

    try:
        with conn.cursor() as cur:
            # Enable pgvector extension
            cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
            logger.info("✅ pgvector extension enabled in database")

            # Table for job listings with 384-dimensional vector embeddings
            cur.execute(f"""
            CREATE TABLE IF NOT EXISTS job_listings (
                id VARCHAR(64) PRIMARY KEY,
                title TEXT NOT NULL,
                company TEXT,
                location TEXT,
                salary TEXT,
                platform TEXT,
                apply_link TEXT,
                description TEXT,
                embedding vector({VECTOR_DIM}),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            # Table for candidate profiles
            cur.execute(f"""
            CREATE TABLE IF NOT EXISTS candidate_profiles (
                id VARCHAR(64) PRIMARY KEY,
                email VARCHAR(255) UNIQUE NOT NULL,
                name TEXT,
                skills JSONB,
                resume_text TEXT,
                embedding vector({VECTOR_DIM}),
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """)

            # Create an HNSW index on embeddings for fast approximate vector search if enough rows
            cur.execute("""
            CREATE INDEX IF NOT EXISTS job_listings_embedding_idx 
            ON job_listings USING hnsw (embedding vector_cosine_ops);
            """)

        logger.info("✅ Cloud PostgreSQL tables initialized successfully with vector(384) index")
        return True
    except Exception as e:
        logger.error(f"❌ Failed to initialize PostgreSQL tables: {e}")
        return False

def upsert_job(job: Dict[str, Any], embedding: List[float]):
    """Stores or updates a job with its vector embedding."""
    conn = get_connection()
    job_id = str(job.get("id"))

    if conn:
        try:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO job_listings (id, title, company, location, salary, platform, apply_link, description, embedding)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                    ON CONFLICT (id) DO UPDATE SET
                        title = EXCLUDED.title,
                        company = EXCLUDED.company,
                        location = EXCLUDED.location,
                        salary = EXCLUDED.salary,
                        platform = EXCLUDED.platform,
                        apply_link = EXCLUDED.apply_link,
                        description = EXCLUDED.description,
                        embedding = EXCLUDED.embedding;
                    """,
                    (
                        job_id,
                        job.get("title", ""),
                        job.get("company", ""),
                        job.get("location", ""),
                        job.get("salary", "Not specified"),
                        job.get("platform", "API"),
                        job.get("applyLink", ""),
                        job.get("description", ""),
                        embedding,
                    )
                )
            return
        except Exception as e:
            logger.error(f"Postgres upsert job error: {e}")

    # Fallback to in-memory store
    _in_memory_jobs[job_id] = {
        **job,
        "embedding": embedding
    }

def vector_search(query_embedding: List[float], limit: int = 20) -> List[Dict[str, Any]]:
    """Performs semantic vector search using pgvector cosine distance (<=>)."""
    conn = get_connection()

    if conn:
        try:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                # 1 - (embedding <=> query) gives cosine similarity (1.0 = identical)
                cur.execute(
                    """
                    SELECT id, title, company, location, salary, platform, apply_link, description,
                           1 - (embedding <=> %s) AS semantic_similarity
                    FROM job_listings
                    ORDER BY embedding <=> %s ASC
                    LIMIT %s;
                    """,
                    (query_embedding, query_embedding, limit)
                )
                rows = cur.fetchall()
                return [dict(r) for r in rows]
        except Exception as e:
            logger.error(f"pgvector query error: {e}")

    # In-memory cosine search fallback
    results = []
    for jid, item in _in_memory_jobs.items():
        emb = item.get("embedding")
        if emb:
            sim = cosine_similarity(query_embedding, emb)
            results.append({
                **item,
                "semantic_similarity": sim
            })

    results.sort(key=lambda x: x.get("semantic_similarity", 0.0), reverse=True)
    return results[:limit]
