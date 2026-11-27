# ⚡ JobPulse AI — Autonomous Career Copilot & Job Crawler

[![React 19](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![pgvector](https://img.shields.io/badge/PostgreSQL-pgvector-336791?logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![Groq LLaMA 3.3](https://img.shields.io/badge/Groq-LLaMA--3.3--70B-F55036?logo=groq&logoColor=white)](https://groq.com/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

> **JobPulse AI** is a full-stack, autonomous career copilot that continuously crawls verified job endpoints, parses your technical PDF resume, calculates 384-dimensional semantic similarity embeddings using `pgvector`, and generates grounded match explanations with Groq's LLaMA-3.3-70B model before delivering curated morning alert digests straight to your inbox.

---

## 📸 Key Capabilities

- **📡 Live Job Radar & Multi-Source Crawler**: On-demand and scheduled background crawling across verified remote APIs (Remotive, Arbeitnow) with automatic deduplication, rich metadata preservation (tags, format, remote status), and stale posting elimination.
- **🎯 Precision Opportunity & Geo-Filter Engine**: Strict word-boundary matching (`\b`) distinguishing internships from full-time roles, automated senior role disqualification, and targeted geographic scope (Remote, India tech hubs, Global, USA, Europe).
- **📄 AI Resume Intelligence & Resilient Fallback**: Drag-and-drop PDF resume parser that routes through the FastAPI + pgvector service when online, and seamlessly fails over to direct Groq Cloud LLM (`qwen/qwen3.8-27b`) when offline.
- **🧠 Hybrid Vector Retrieval (RAG)**: Uses 384-dimensional semantic vector embeddings stored in PostgreSQL with `pgvector` to compute cosine similarity alongside direct keyword overlap rules.
- **🤖 Groq LLM Grounded Explanations**: Generates personalized, bulleted *"Why This Fits You"* explanations for every qualifying job opportunity without generic AI fluff.
- **⏰ Automated Precision Alarm & Digest**: Multi-user cron scheduler delivering alerts sharp at user-configured alert times, accompanied by an editorial email layout and automated onboarding welcome emails.
- **🎨 Editorial UI & Directional Motion**: Minimalist editorial frontend inspired by modern design standards, featuring fluid typography, directional scroll-reveal animations, responsive layouts, authenticated session avatars, and full dark/light theme support.
- **📊 Real-time Diagnostics**: Detailed telemetry dashboards for tracking platform harvest yield, match score distributions, active skill coverage, and live stdout streaming.

---

## 🏗️ Architecture Overview

```
                                ┌───────────────────────────────────────┐
                                │           React 19 Frontend           │
                                │   (Tailwind, CSS Vars, Lucide, Vite)  │
                                └──────────────────┬────────────────────┘
                                                   │ REST API
                                                   ▼
                                ┌───────────────────────────────────────┐
                                │          Node.js Express API          │
                                │      (JWT Auth, Cron, Nodemailer)     │
                                └───┬───────────────────────────────┬───┘
                                    │                               │
            ┌───────────────────────┴──────────────┐                │
            ▼                                      ▼                ▼
┌───────────────────────┐              ┌───────────────────────┐ ┌───────────────┐
│     Job Crawlers      │              │  FastAPI AI Service   │ │ Local Stores  │
│ (Remotive, Arbeitnow) │              │  (Port 8000, Python)  │ │ (JSON / State)│
└───────────────────────┘              └───────────┬───────────┘ └───────────────┘
                                                   │
                                   ┌───────────────┴───────────────┐
                                   ▼                               ▼
                       ┌───────────────────────┐       ┌───────────────────────┐
                       │  PostgreSQL pgvector  │       │   Groq Cloud (LLM)    │
                       │ 384-dim Embeddings    │       │   LLaMA-3.3-70B       │
                       └───────────────────────┘       └───────────────────────┘
```

---

## 📁 Repository Structure

```
job-alert-bot/
├── ai-service/                  # Python FastAPI AI Microservice
│   ├── main.py                  # API endpoints (/ai/extract-resume, /ai/match-and-explain)
│   ├── embeddings.py            # 384-dimensional dense vector embedding generator
│   ├── groq_service.py          # Groq LLaMA-3.3-70B integration & 60+ skill taxonomy
│   ├── db.py                    # PostgreSQL + pgvector connection & similarity queries
│   ├── schemas.py               # Pydantic models & request/response validation
│   └── requirements.txt         # Python service dependencies
│
├── backend/                     # Node.js Express Core Backend
│   ├── server.js                # Server entry point & middleware configuration
│   ├── scripts/                 # Diagnostic test utilities (testEmail.js, testSMS.js)
│   └── src/
│       ├── aiClient.js          # HTTP bridge to FastAPI AI service
│       ├── apiJobs.js           # Multi-source API crawlers (Remotive, Arbeitnow)
│       ├── auth.js              # JWT authentication & password hashing
│       ├── emailService.js      # Nodemailer templates & HTML alert generator
│       ├── jobRunner.js         # Core pipeline orchestrator (fetch -> score -> alert)
│       ├── profile.js           # Profile configuration reader & updates
│       ├── resumeParser.js      # Fallback PDF parser with heuristic extraction
│       ├── routes.js            # Express router endpoints
│       ├── scheduler.js         # Node-cron background jobs (09:00 IST daemon)
│       ├── scorer.js            # Hybrid scoring & deduplication logic
│       ├── scrapers.js          # Direct web scrapers with Cheerio
│       └── store.js             # Global state persistence
│
└── frontend/                    # Modern React 19 Client
    ├── index.html               # Entry HTML with custom fonts & Tailwind CDN
    ├── vite.config.js           # Vite build configuration
    └── src/
        ├── App.jsx              # Main tab router, theme provider & global state
        ├── components/
        │   ├── LandingPage.jsx  # Editorial home page with slow scroll-reveal animations
        │   ├── Navbar.jsx       # Universal responsive top navigation
        │   ├── DashboardTab.jsx # Live Job Radar with instant search & filter chips
        │   ├── ResumeTab.jsx    # Drag-and-drop resume parser & skills manager
        │   ├── MatchingEngineTab.jsx # Score cutoffs, keyword rules & volume caps
        │   ├── AnalyticsTab.jsx # Telemetry charts, yield tracking & match spread
        │   ├── TerminalTab.jsx  # Live console stdout log streaming
        │   ├── JobCard.jsx      # Clean card representation for job postings
        │   ├── JobModal.jsx     # Detailed role drawer with AI match insights
        │   ├── AuthModal.jsx    # Glassmorphism JWT authentication modal
        │   └── ToastContainer.jsx # Non-intrusive floating status notifications
        └── styles/
            └── global.css       # Unified design system tokens & directional animations
```

---

## 🚀 Quickstart Guide

### Prerequisites
- **Node.js**: v18.0.0 or later
- **Python**: v3.10 or later (for AI microservice)
- **Git**

---

### 1. Clone Repository & Setup Environment
```bash
git clone https://github.com/Prithviraj-Dhavan/job-alert-bot.git
cd job-alert-bot
```

Create `.env` inside `backend/`:
```env
PORT=3000
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
ALERT_TO=your_recipient_email@gmail.com
JWT_SECRET=your_secret_jwt_key_here
```

*(Optional)* Create `.env` inside `ai-service/`:
```env
GROQ_API_KEY=gsk_your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
DATABASE_URL=postgresql://user:pass@ep-host.neon.tech/neondb?sslmode=require
```

---

### 2. Start the Backend (Node.js)
```bash
cd backend
npm install
npm start
```
> Server runs on `http://localhost:3000`.

---

### 3. Start the AI Microservice (Python FastAPI)
```bash
cd ../ai-service
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```
> AI Microservice runs on `http://localhost:8000`. If offline, backend seamlessly uses local heuristic fallbacks.

---

### 4. Start the Frontend (React + Vite)
```bash
cd ../frontend
npm install
npm run dev
```
> Frontend runs on `http://localhost:5173`.

---

## 🛠️ Tech Stack

| Tier | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Lucide Icons, Canvas Confetti |
| **Backend** | Node.js, Express, Nodemailer, Node-Cron, Multer, Cheerio, Axios, JWT |
| **AI & RAG Service** | FastAPI, Python 3.12, Groq SDK, PyPDF, Pydantic |
| **Vector DB / Storage** | PostgreSQL with `pgvector`, 384-dimensional dense semantic vectors |
| **Data Feeds** | Remotive API, Arbeitnow Verified Feeds, Direct Career Portals |

---

## 📄 License & Attribution

Developed with precision by **[Prithviraj Dhavan](https://github.com/Prithviraj-Dhavan)**.  
Released under the MIT License.
