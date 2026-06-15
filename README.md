# ResumeAI 🚀

> **AI-Powered ATS Resume Optimizer** — A full-stack SaaS platform built with FastAPI + React + OpenRouter AI

---

## Features

| Feature | Description |
|---|---|
| 🔐 **Auth System** | Signup, Login, JWT sessions |
| 🔍 **ATS Analyzer** | Upload PDF/DOCX, get AI score 0–100 |
| 🎯 **Job Match** | Compare resume vs job description |
| ✨ **AI Optimizer** | Before/after rewrite of each section |
| 🏗️ **Resume Builder** | Form-based builder with live preview + PDF export |
| 📋 **History** | All uploads and saved resumes |

---

## Project Structure

```
Resume maker/
├── backend/          # Python FastAPI server
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── auth.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt
│   └── .env.example
└── frontend/         # React + Vite app
    ├── src/
    │   ├── components/
    │   ├── pages/
    │   ├── services/
    │   ├── hooks/
    │   └── utils/
    └── .env.example
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- An [OpenRouter](https://openrouter.ai/) API key (free tier available)

---

### 1. Backend Setup

```bash
cd backend

# Create a virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment variables
copy .env.example .env
# → Open .env and fill in your OPENROUTER_API_KEY and SECRET_KEY

# Start the server
uvicorn app.main:app --reload
```

Backend runs at: **http://localhost:8000**
API docs: **http://localhost:8000/docs**

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Set up environment variables
copy .env.example .env
# → Default: VITE_API_BASE_URL=http://localhost:8000

# Start dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## Environment Variables

### Backend `.env`

| Variable | Description | Default |
|---|---|---|
| `OPENROUTER_API_KEY` | Your OpenRouter API key | *required* |
| `SECRET_KEY` | JWT signing secret | *required* |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifespan | `1440` (24h) |
| `DATABASE_URL` | SQLite path | `sqlite:///./resumeai.db` |
| `OPENROUTER_MODEL` | AI model to use | `mistralai/mistral-7b-instruct` |

### Frontend `.env`

| Variable | Description | Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend URL | `http://localhost:8000` |

---

## Recommended OpenRouter Models (Free Tier)

- `mistralai/mistral-7b-instruct` (default — fast, good JSON output)
- `meta-llama/llama-3-8b-instruct`
- `google/gemma-7b-it`

Change `OPENROUTER_MODEL` in your `.env` to switch models.

---

## Security Notes

- ✅ API key stored only in backend `.env`
- ✅ Passwords hashed with bcrypt
- ✅ All protected routes require JWT Bearer token
- ✅ File uploads validated (type + size)
- ⚠️ Never commit your `.env` file to git

---

## Tech Stack

**Backend:** FastAPI, SQLAlchemy, SQLite, passlib (bcrypt), python-jose (JWT), httpx, pdfplumber, python-docx

**Frontend:** React 18, Vite, React Router v6, Axios, Vanilla CSS

**AI:** OpenRouter API (mistral-7b-instruct by default)
