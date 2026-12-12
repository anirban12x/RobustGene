# 03 · System Architecture and Codebase Map

## Dual-Mode Backend Design
RobustGene supports **two seamless execution modes** controlled by `frontend/src/lib/api.ts`:
1. **Local Single-Command Mode (`npm start` / `npm run dev`):**
   - `scripts/run-all.mjs` spawns Python FastAPI (`uvicorn app.main:app --port 8000`) and Next.js (`:3000`) with `NEXT_PUBLIC_USE_LOCAL_BACKEND=true`.
   - Frontend calls `http://localhost:8000/api/*` (Python NetworkX + NumPy + SciPy + Pandas).
2. **Vercel Serverless Mode (One-Click Cloud Deploy):**
   - When `NEXT_PUBLIC_USE_LOCAL_BACKEND` is unset, `api.ts` calls same-origin `/api/*` Next.js Route Handlers (`frontend/src/app/api/{health,upload,analyze}/route.ts`).
   - Route handlers run `frontend/src/lib/robustgene-engine.ts` (exact TypeScript port of the algorithms) with a stateless `graph_data` fallback so `/api/analyze` never `404`s across separate serverless instances.

---

## Directory & File Map

### Root
- `package.json` — Unified `npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run typecheck`.
- `scripts/run-all.mjs` — Cross-platform process manager for backend + frontend.
- `README.md` — Fresh-clone setup, single-command run, and 1-click Vercel guide.

### Backend (`backend/`)
- `app/main.py` — FastAPI app, CORS (`localhost:3000` & `127.0.0.1:3000`), router mounted at `/api`.
- `app/api/schemas.py` — Strict Pydantic models matching `03_API_Contracts.md`.
- `app/api/endpoints.py` — `/health`, `/upload`, `/analyze` (synchronous `def` so FastAPI runs CPU-bound PageRank in a threadpool).
- `app/core/config.py` — Limits (`5 MB`, `5-5000` nodes, `10-50000` edges, `20000` large-graph cap).
- `app/core/dataset_store.py` — Thread-safe in-memory `dataset_id -> nx.Graph` store.
- `app/algorithms/{graph_builder,pagerank_engine,perturbation,scoring,metrics}.py` — Pure, FastAPI-independent algorithms.
- `app/utils/helpers.py` — `make_rng`, `rank_scores`, `effective_num_variants`.
- `evaluation/run_evaluation.py` — Stage 3 synthetic + Yeast STRING/SGD benchmark suite.
- `scripts/make_demo.py` — Generates `frontend/public/demo_network.csv` (`BA(500, 3, seed=42)`).
- `scripts/build_stage1_docs.py` — Generates `REPORT.docx` and `PRESENTATION.pptx`.
- `scripts/stage1_browser_qa.py` — Playwright Chromium QA across all 16 pages.
- `test_algo.py`, `test_api.py` — 22 `pytest` unit & API tests.

### Frontend (`frontend/`)
- `src/lib/stages.ts` — Single source of truth for stage locking (`NEXT_PUBLIC_UNLOCKED_STAGE`, default `1`).
- `src/lib/store.ts` — Zustand store (`datasetId`, `stats`, `graphData`, `analysisResults`, `parameters`, `unlockedStage`).
- `src/lib/pages.ts` — Metadata, objectives, one-sentence summaries, and tour notes for sections `01`–`16`.
- `src/data/papers.ts` — 15 opened and verified academic papers.
- `src/components/shell/AppShell.tsx` — Top bar (Stage Switcher, Guided Tour, Present Mode, **Settings gear** stage toggle), numbered sidebar `01`–`16`, and locked-stage modal.
- `src/components/spec/{Panel,Callout,MathFormula,DiagramFrame,PageFrame}.tsx` — Engineering Drawing Board primitives.
- `src/components/{graph/NetworkGraph,charts/ScatterPlot,charts/MetricCards,tables/GeneDataTable,tables/TraceDialog,upload/FileDropzone,upload/LoadingOverlay}.tsx` — Prototype & dashboard components.
- `src/app/{page,background,literature,research-gap,requirements,thought-process,models,methodology,architecture,algorithms,prototype,evaluation-plan,project-plan,limitations,notation,references,dashboard}/page.tsx` — All 16 pages + `/dashboard` stage guard.
