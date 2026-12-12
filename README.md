# RobustGene

**Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis**  
*7th Semester Final-Year Project — Group 14 (Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal)*  
*Project Guide: Dr. Tapan Chowdhury*

---

## Single-Command Local Run (Backend + Frontend Together)

### Prerequisites
- Python **3.10+** (verified on Python 3.11.9)
- Node.js **18+** and npm (verified on Node v22.22.2, npm 10.9.7)

### One-Time Setup
```bash
# 1. Backend venv
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # Linux/macOS: source venv/bin/activate
pip install -r requirements.lock
cd ..

# 2. Frontend dependencies
cd frontend
npm ci
cd ..
```

### Run Everything With One `npm` Command (from repo root)
```bash
# Development mode (FastAPI :8000 + Next.js :3000)
npm run dev

# Production mode (build + FastAPI :8000 + Next.js :3000)
npm run build
npm start

# Run all backend pytest + frontend TypeScript checks
npm test
```

Open `http://localhost:3000`. Use the **Settings (gear icon)** in the top bar to switch between **Stage 1 (7th Final)**, **Stage 2 (8th Mid — custom CSV upload, sliders, KPIs)**, and **Stage 3 (8th Final)**.

---

## One-Click Vercel Deployment

The `frontend/` app includes built-in Next.js Route Handlers (`/api/health`, `/api/upload`, `/api/analyze`) running the exact RobustGene graph builder, weighted PageRank, SWI, APT, and Robust Score algorithms in TypeScript—so **Vercel deployment requires zero external backend and zero environment variables**.

1. Import `https://github.com/anirban12x/RobustGene` in Vercel.
2. Set **Root Directory** to `frontend`.
3. Click **Deploy** (leave Environment Variables empty).

---

## Repository Structure
- `package.json` + `scripts/run-all.mjs` — Single-command local launcher (`npm run dev`, `npm start`, `npm test`)
- `backend/` — FastAPI + Python algorithm core (`graph_builder`, `pagerank_engine`, `perturbation`, `scoring`, `metrics`) + 22 `pytest` tests
- `frontend/` — Next.js 14 (App Router), light-mode Engineering Drawing Board UI, built-in `/api/*` serverless routes for Vercel, and Stage Settings toggle
- `docs/` — Stage 1 report (`.md`/`.docx`), slides (`.md`/`.pptx`), 3-minute demo script, viva guide, checklists, and screenshots
