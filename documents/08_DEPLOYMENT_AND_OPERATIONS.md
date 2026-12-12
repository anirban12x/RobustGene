# 08 · Deployment and Operations

## 1. Local Single-Command Run (FastAPI + Next.js Together)
From the repository root:
```powershell
# Development (hot reload on :8000 and :3000)
npm run dev

# Production build & run (:8000 and :3000)
npm run build
npm start

# Run full backend pytest + frontend TypeScript check
npm test
```
Press `Ctrl+C` once to stop both servers cleanly.

---

## 2. One-Click Vercel Deployment (Zero Env Vars)
The `frontend/` directory includes built-in Next.js Route Handlers (`/api/health`, `/api/upload`, `/api/analyze`) powered by `frontend/src/lib/robustgene-engine.ts`.

### Option A: Vercel Web Dashboard
1. Go to `https://vercel.com/new` and import `https://github.com/anirban12x/RobustGene`.
2. Set **Root Directory** to **`frontend`**.
3. Leave Environment Variables empty and click **Deploy**.

### Option B: Vercel CLI (Already Installed: `69.1.0`)
```powershell
vercel login
cd frontend
vercel --prod --yes
```

---

## 3. Toggling Stages During Evaluation / Viva
- Click the **Settings (gear)** icon in the top-right navbar.
- Select **Stage 1 (7th Final)**, **Stage 2 (8th Mid)**, or **Stage 3 (8th Final)** — updates immediately and persists in `localStorage`.

---

## 4. Generating Stage 1 Word & PowerPoint Deliverables
```powershell
backend/venv/Scripts/python.exe backend/scripts/build_stage1_docs.py
```
Outputs `docs/stage1/REPORT.docx` and `docs/stage1/PRESENTATION.pptx`.
