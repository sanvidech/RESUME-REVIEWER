# AI-Powered Resume Reviewer

A full-stack AI web application designed to help job seekers evaluate and optimize their resumes against specific job descriptions and Applicant Tracking Systems (ATS). Built with a **React + Vite + Tailwind CSS** frontend and a **Python + FastAPI** backend, the platform combines literal keyword matching, vector embeddings, and **Google Gemini 2.5 Pro** analysis into a unified match score with actionable feedback, live editing, and tailored cover letter generation.

---

## Table of Contents

- [Overview & Scoring Engine](#-overview--scoring-engine)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Local Setup Guide](#-local-setup-guide)
- [API Endpoints](#-api-endpoints)
- [Security & Credential Hygiene](#-security--credential-hygiene)

---

## Overview & Scoring Engine

Unlike basic keyword scanners, this application evaluates candidate-job alignment using a **3-part weighted scoring engine** (`backend/services/ai_service.py`):

| Component | Weight | How It Works |
| :--- | :---: | :--- |
| **Keyword Match** | `30%` | Extracts hard skills, tools, certifications, and methodologies from the job description via Gemini and checks coverage across the resume text. |
| **Semantic Similarity** | `30%` | Generates dense vector embeddings for both the resume and job description using `models/gemini-embedding-2` and computes cosine similarity (`0–100`). |
| **LLM Qualitative Evaluation** | `40%` | Uses `gemini-2.5-pro` with structured JSON output to score **Skills Fit**, **Experience Fit**, and **Domain Fit** (`0–100` each) and averages them. |

$$\text{Overall Score} = \lfloor 0.30 \times \text{Keyword} + 0.30 \times \text{Semantic} + 0.40 \times \text{LLM} \rfloor$$

---

## Key Features

- **Multi-Dimensional Match Breakdown:** Visualizes overall match percentage alongside Keyword, Semantic, and LLM sub-scores (`Skills Fit`, `Experience Fit`, `Domain Fit`).
- **ATS PDF Pre-Screening:** Uses PyMuPDF (`fitz`) to extract text and detect embedded images in uploaded PDFs that can break traditional ATS parsers.
- **Missing Skills & Actionable Suggestions:** Highlights required job-description skills absent from the resume along with concrete strengths and targeted improvements.
- **Before & After Rewrite Suggestions:** Identifies weak or unquantified bullet points and suggests impact-driven rewrites with clear rationales.
- **Live In-App Resume Editor:** Edit extracted resume text directly in the browser and re-score against the same job description in real time (`POST /api/review-raw`) without re-uploading a PDF.
- **AI Cover Letter Generator:** Drafts a personalized cover letter tailored to your resume, the target job description, and identified skill gaps (`POST /api/cover-letter/{score_id}`).
- **User Accounts & Review History:** Secure email/password authentication with `bcrypt` hashing and JWT bearer tokens (`7-day` expiry), persisting users, resumes, job descriptions, and score history in SQLite via SQLAlchemy.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Axios, Lucide React
- **Backend:** Python, FastAPI, Uvicorn, SQLAlchemy, SQLite, Pydantic, PyMuPDF (`fitz`), PyJWT, `bcrypt`, `python-dotenv`
- **AI & Embeddings:** Google Gemini API (`gemini-2.5-pro` & `models/gemini-embedding-2`)

---

## Project Structure

```text
RESUME-REVIEWER/
├── backend/
│   ├── services/
│   │   ├── ai_service.py       # 3-part scoring engine, rewrites & cover letter generation
│   │   ├── pdf_service.py      # PDF text extraction & ATS image checks (PyMuPDF)
│   │   └── similarity.py       # Cosine similarity calculation for embeddings
│   ├── .env.example            # Template for required backend environment variables
│   ├── auth.py                 # bcrypt password hashing & JWT token utilities
│   ├── database.py             # SQLAlchemy engine & SQLite session setup
│   ├── main.py                 # FastAPI app, auth routes, review & history endpoints
│   ├── models_db.py            # SQLAlchemy ORM models (User, Resume, JobDescription, Score)
│   └── requirements.txt        # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AuthForms.jsx       # Login & registration UI
│   │   │   ├── Dashboard.jsx       # Historical review table & detail view
│   │   │   ├── LiveEditor.jsx      # In-browser resume text editor & instant rescore
│   │   │   ├── ReviewForm.jsx      # PDF upload & job description input form
│   │   │   └── ReviewResults.jsx   # Score gauges, rewrites, ATS alerts & cover letter UI
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # JWT auth state persisted in localStorage
│   │   ├── App.jsx                 # Main application shell & view routing
│   │   └── main.jsx                # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── README.md
└── run_all.ps1                 # Windows convenience script to launch backend & frontend
```

---

## Local Setup Guide

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Python** (3.10+ recommended)
- A **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/sanvidech/RESUME-REVIEWER.git
cd RESUME-REVIEWER
```

### 2. Backend Setup

Create a Python virtual environment inside `backend/` and install the required packages:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

- **Windows (PowerShell):**
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Windows (Command Prompt):**
  ```cmd
  .\venv\Scripts\activate.bat
  ```
- **macOS / Linux:**
  ```bash
  source venv/bin/activate
  ```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Copy the example environment file and populate your own credentials inside `backend/.env` (**never commit `.env` to version control**):

- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux:**
  ```bash
  cp .env.example .env
  ```

Edit `backend/.env`:

```env
GEMINI_API_KEY=your_google_gemini_api_key_here
JWT_SECRET_KEY=replace_with_a_long_random_secret_string
```

> **Tip:** You can generate a strong `JWT_SECRET_KEY` with Python:
> ```bash
> python -c "import secrets; print(secrets.token_hex(32))"
> ```

### 4. Frontend Setup

Open a new terminal, navigate to `frontend/`, and install npm dependencies:

```bash
cd frontend
npm install
```

### 5. Run the Application

#### Option A: Quick Start on Windows (PowerShell)

From the project root (`RESUME-REVIEWER/`), run:

```powershell
.\run_all.ps1
```

This opens two PowerShell windows—one for the FastAPI backend and one for the Vite frontend.

#### Option B: Run Manually in Two Terminals

**Terminal 1 — Backend (`http://localhost:8000`):**

```bash
cd backend
# Activate venv first, then run:
uvicorn main:app --reload
```

Interactive API documentation will be available at `http://localhost:8000/docs`.

**Terminal 2 — Frontend (`http://localhost:5173`):**

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser, create an account, upload a PDF resume, and paste a job description to run your first review.

---

## API Endpoints

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | No | Register a new user and receive a JWT access token. |
| `POST` | `/api/auth/login` | No | Authenticate an existing user and receive a JWT token. |
| `POST` | `/api/review` | Yes (Bearer) | Upload a PDF resume and job description for full analysis. |
| `POST` | `/api/review-raw` | Yes (Bearer) | Re-score edited plain-text resume content from the Live Editor. |
| `GET` | `/api/history` | Yes (Bearer) | Retrieve past resume review scores and feedback for the user. |
| `POST` | `/api/cover-letter/{score_id}` | Yes (Bearer) | Generate a tailored cover letter for a saved review ID. |

---

## Security & Credential Hygiene

- `.env` and `.env.*` files (except `.env.example`), `*.db` / `*.sqlite` / `*.sqlite3` databases, virtual environments (`venv/`, `.venv/`), `node_modules/`, and `*.pem` / `*.key` / `*.crt` files are excluded via `.gitignore`.
- Passwords are hashed using `bcrypt` prior to storage, and authentication uses HS256 JWT tokens signed with `JWT_SECRET_KEY`.
- Always set a strong, unique `JWT_SECRET_KEY` and keep your `GEMINI_API_KEY` private.
