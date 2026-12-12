# RobustGene

**Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis**  
*7th Semester Final-Year Project — Group 14 (Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal)*  
*Project Guide: Dr. Tapan Chowdhury*

RobustGene measures how reliable PageRank-based gene prioritization is when an interaction network is noisy or dependent on a few central hubs. For each gene, it computes baseline PageRank, **SWI** (stochastic edge-perturbation rank stability and top-10 frequency), **APT** (single-hub removal vulnerability), and a combined **Robust Score**.

---

## Quick Start (Fresh Clone)

### Prerequisites
- Python **3.10+** (verified on Python 3.11.9)
- Node.js **18+** and npm (verified on Node v22.22.2, npm 10.9.7)

### 1. Backend Setup & Run
```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Linux / macOS:
# source venv/bin/activate

pip install -r requirements.lock
uvicorn app.main:app --port 8000
```
The API will be available at `http://localhost:8000/api` (`GET /api/health` returns `{"status":"ok","version":"1.0.0"}`).

### 2. Frontend Setup & Run
In a second terminal from the repository root:
```bash
cd frontend
npm ci
npm run build
npm run start
```
Open `http://localhost:3000` in your browser. Click **Load Demo Network (Synthetic Data)** to load the bundled 500-node Barabási–Albert synthetic network (`frontend/public/demo_network.csv`), adjust parameters if desired, and click **Run Analysis**.

*(For development mode with hot reload, use `npm run dev` instead of `npm run build && npm run start`.)*

---

## One-Command Reference

| Task | Command (from repo root) |
|---|---|
| Run all backend tests (`pytest`) | `cd backend && ./venv/Scripts/pytest.exe -v` |
| Regenerate synthetic demo CSV | `cd backend && ./venv/Scripts/python.exe scripts/make_demo.py` |
| Run scientific evaluation | `cd backend && ./venv/Scripts/python.exe -u evaluation/run_evaluation.py` |
| Start backend server | `cd backend && ./venv/Scripts/uvicorn.exe app.main:app --port 8000` |
| Typecheck & build frontend | `cd frontend && npm run typecheck && npm run build` |
| Start frontend server | `cd frontend && npm run start` |

---

## Repository Structure
- `backend/app/algorithms/` — Pure, FastAPI-independent graph construction, PageRank, SWI/APT perturbation, scoring, and metrics modules
- `backend/app/api/` — FastAPI endpoints (`/api/health`, `/api/upload`, `/api/analyze`) and strict Pydantic schemas
- `backend/evaluation/` — Synthetic and real Yeast PPI evaluation scripts
- `frontend/src/` — Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn UI, Recharts, and `react-force-graph-2d`
- `docs/` — Project report, slides, demo script, viva guide, evaluation notes, and build log
