# AI-Powered Resume Reviewer

A full-stack, AI-driven web application built to help job seekers tailor their resumes to specific job postings and beat Applicant Tracking Systems (ATS). Built with a **React/Tailwind** frontend and a **Python/FastAPI** backend, the platform leverages **Google's Gemini 2.5 Pro** and vector embeddings to evaluate resumes against job descriptions.

Unlike standard keyword scanners, this application uses a custom **3-part scoring engine** that combines literal keyword matching, semantic similarity (to catch paraphrased skills), and strict LLM evaluation to generate a highly accurate "Match Score."

## 🚀 Key Features

*   **Intelligent Scoring:** Breaks down candidate fit by Skills, Experience, and Domain alignment.
*   **ATS Pre-Screening:** Analyzes uploaded PDFs for unreadable formatting or embedded images that cause standard ATS parsers to fail.
*   **Actionable Feedback & Rewrites:** Identifies missing skills and targets weak bullet points, providing quantified "Before & After" rewrite suggestions.
*   **Live In-App Editor:** Allows users to edit their resume text directly in the browser and instantly re-score their profile to see their match percentage increase in real-time.
*   **Automated Cover Letters:** Uses the identified gaps and matched strengths to instantly draft a highly personalized, persuasive cover letter.
*   **Secure User History:** Features full JWT authentication and a SQLite database to securely save user profiles, resumes, and historical scores for future reference.

## 🛠️ Tech Stack

*   **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide React (Icons)
*   **Backend:** Python, FastAPI, SQLAlchemy, SQLite, bcrypt, PyJWT, PyMuPDF (fitz)
*   **AI Integration:** Google Gemini API (`gemini-2.5-pro` & `gemini-embedding-2`)

## ⚙️ Local Setup Guide

Follow these steps to run the project locally on your machine.

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [Python](https://www.python.org/) (3.9 or higher)
*   A [Google Gemini API Key](https://aistudio.google.com/app/apikey)

### 1. Clone the Repository
```bash
git clone https://github.com/puneethkumarj2007/AI-POWERED-RESUME-REVIEWER.git
cd AI-POWERED-RESUME-REVIEWER
```

### 2. Backend Setup
Navigate to the backend directory, create a virtual environment, and install dependencies.

```bash
cd backend
python -m venv venv

# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Environment Variables
In the `backend` folder, create a `.env` file and add your secret keys. **Never commit this file.**

```env
# backend/.env
GEMINI_API_KEY=your_google_gemini_api_key_here
JWT_SECRET_KEY=a_super_secret_random_string_for_jwt
```

### 4. Frontend Setup
Open a new terminal window, navigate to the frontend directory, and install the required npm packages.

```bash
cd frontend
npm install
```

### 5. Running the Application

You can start both servers simultaneously using the provided PowerShell script (Windows):
```powershell
.\run_all.ps1
```

**Or manually start them in separate terminals:**

**Terminal 1 (Backend):**
```bash
cd backend
.\venv\Scripts\activate
uvicorn main:app --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend API at `http://localhost:8000`.

## 🔒 Security Note
This repository is configured to ignore `.env`, virtual environments, and SQLite databases to prevent credential leaks. Always keep your API keys secure.
