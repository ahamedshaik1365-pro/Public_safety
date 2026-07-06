# AI Digital Public Safety Intelligence Platform

Repository: https://github.com/ahamedshaik1365-pro/Public_safety

Production-style full-stack hackathon platform for predictive public safety intelligence across citizens, police departments, banks, and administrators.

## What Is Included

- React + Vite + Tailwind frontend with dark mode, animated landing page, dashboards, charts, Leaflet map, fraud graph, chatbot, search, and module tools.
- FastAPI backend with JWT authentication, password hashing, role-based authorization, seeded demo accounts, analysis APIs, agentic coordinator, dashboard APIs, and PDF report generation.
- Mock AI modules for digital arrest scams, phishing, voice scams, counterfeit currency, fake QR codes, predictive trends, and fraud graph intelligence.
- Sample dataset, Docker support, Nginx frontend hosting, PostgreSQL/MongoDB/Neo4j services for production extension.

## Demo Accounts

The easiest way to access the app is:

1. Open `http://localhost:5173`.
2. Click `One-Click Demo Access`.
3. Choose `Citizen`, `Police`, `Bank`, or `Admin`, then click `Enter`.

All demo accounts still use password `Password123` for manual login.

| Role | Email |
| --- | --- |
| Citizen | `citizen@demo.in` |
| Police Officer | `police@demo.in` |
| Bank Officer | `bank@demo.in` |
| Administrator | `admin@demo.in` |

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Frontend: `http://localhost:5173`

## Docker

```bash
docker compose up --build
```

Nginx-hosted frontend runs at `http://localhost:8080`; backend runs at `http://localhost:8000`.

## Architecture

```text
frontend/
  src/
    components/      shared shell and cards
    context/         auth and theme state
    pages/           landing, auth, role dashboards, tools
    services/        Axios API client
backend/
  app/
    api/             REST endpoints
    ai/              dummy AI and agent coordinator
    core/            config, DB, security
    models/          SQLAlchemy entities
    schemas/         Pydantic contracts
    services/        dashboard/report helpers
  sample_data/       starter fraud examples
```

## Extending Real AI

The mock AI engines are intentionally modular. Replace `backend/app/ai/risk_engine.py` with production integrations for:

- Whisper for speech-to-text.
- OpenCV/EasyOCR/Tesseract for currency and QR image analysis.
- HuggingFace/Sentence Transformers for message classification.
- Gemini API for multilingual chatbot and report narratives.
- Neo4j graph algorithms for entity risk scoring.

## Security Notes

The app includes JWT, password hashing, role checks, input schemas, and secure upload surfaces. For production, add managed secrets, rate limiting middleware, file malware scanning, audit logging, HTTPS-only cookies, object storage, and model monitoring.

## Git Ignore

This repository excludes local environment files, Python caches, frontend build output, and editor metadata through the root `.gitignore`.
