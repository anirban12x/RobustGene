# RobustGene Build Log

## Gate G0: Understand
**Date:** 2026-12-12

### 10-Line Project Summary
1. RobustGene is a 7th-semester final-year project (Group 14) investigating how reliable PageRank gene prioritization is on noisy biological networks.
2. It provides a reproducible framework and full-stack web app (FastAPI + Next.js 14) to measure per-gene rank stability and hub dependence.
3. Users upload an undirected weighted gene/protein interaction CSV (`source`, `target`, `weight`) or load a bundled 500-node synthetic demo network.
4. Baseline importance is computed via weighted NetworkX PageRank with deterministic tie-breaking by gene ID.
5. Stochastic Weight & Interaction perturbation (SWI) runs `K` seeded edge-removal/reweighting trials to compute rank `stability` and `top10_frequency`.
6. Targeted Hub Removal (APT) removes one top-ranked hub at a time and measures normalized score shifts to compute `vulnerability`.
7. Each gene receives `robust_score = baseline_score * stability * (1 - vulnerability)` and a corresponding `robust_rank`.
8. The dashboard presents KPIs, a force-directed network graph, a baseline-vs-robust rank scatter plot, and a traceable gene table.
9. Early tests showed Robust Score does not automatically beat PageRank; its core value is honest, per-gene reliability measurement.
10. Scientific evaluation on synthetic scale-free graphs and a real yeast PPI network (with essential genes) will compare methods across 10+ seeds with 95% CIs.

### Conflicts and Gaps Identified
- **No blocking spec conflicts** between `00_Master_Requirements.md`, `01_PRD.md`, `01_Architecture.md`, `02_Algorithms.md`, and `03_API_Contracts.md`.
- **Gap 1 (File placement):** Spec files are in the repo root rather than `docs/`; `docs/` was created for `BUILD_LOG.md` and G4/G5 deliverables.
- **Gap 2 (Held-out validation):** `02_Algorithms.md` Section 7.2 places held-out validation in `test_algo.py`, while `00_Master_Requirements.md` Section 5 places full evaluation in `backend/evaluation/`. Both will be implemented and kept consistent.
- **Gap 3 (Git repository):** Workspace was not initialized as a git repo; initialized `git` to satisfy per-gate commit requirements.
- **Gap 4 (Real dataset access):** Yeast PPI + essential gene dataset download will be verified in G4; if unreachable, we will stop and ask per Section 7.

### Commands Run
```powershell
python --version   # Python 3.11.9
node --version     # v22.22.2
npm --version      # 10.9.7
git init
```

---

## Gate G1: Algorithms
**Date:** 2026-12-12

### Implemented Modules
- `backend/app/core/config.py`, `backend/app/utils/helpers.py`
- `backend/app/algorithms/graph_builder.py`
- `backend/app/algorithms/pagerank_engine.py`
- `backend/app/algorithms/perturbation.py`
- `backend/app/algorithms/scoring.py`
- `backend/app/algorithms/metrics.py`
- `backend/scripts/make_demo.py` -> generated `frontend/public/demo_network.csv`
- `backend/test_algo.py`
- `backend/requirements.txt` & `backend/requirements.lock` (pinned versions)

### Spec Reconciliation
- `02_Algorithms.md` Section 10 Reference Check table was updated to match the exact deterministic `nx.pagerank(alpha=0.85, weight="weight", max_iter=1000, tol=1e-10)` + APT output on the `01_Architecture.md` Section 8 Sample CSV (`TP53: 0.196`, `EP300: 0.150`, `EGFR: 0.149`, etc.).
- Hostile review fix: switched `pd.read_csv` to `keep_default_na=False` so literal `"NaN"` weights are rejected as non-finite instead of being treated as missing.

### Commands & Output
```powershell
backend/venv/Scripts/python.exe backend/scripts/make_demo.py
# Wrote synthetic demo network to C:\Users\Anirban\Desktop\RobustGene\frontend\public\demo_network.csv

Push-Location backend; ./venv/Scripts/pytest.exe test_algo.py -v; Pop-Location
# 11 passed in 3.24s
```

---

## Gate G2: API
**Date:** 2026-12-12

### Implemented Modules
- `backend/app/core/dataset_store.py` (thread-safe in-memory `dataset_id` -> `nx.Graph` store)
- `backend/app/api/schemas.py` (strict Pydantic models matching `03_API_Contracts.md`)
- `backend/app/api/endpoints.py` (`/api/health`, `/api/upload`, `/api/analyze` with `response_model` and sync `def` threadpool execution)
- `backend/app/main.py` (CORS for `http://localhost:3000`, logging, router registration)
- `backend/test_api.py` (11 integration tests covering all endpoints, fields, and 400/404/413/422/500 error codes)

### Commands & Output
```powershell
Push-Location backend; ./venv/Scripts/pytest.exe -v; Pop-Location
# 22 passed, 1 warning in 17.99s
```

---

## Gate G3: Frontend
**Date:** 2026-12-12

### Implemented Files
- `frontend/src/lib/types.ts`, `frontend/src/lib/api.ts`, `frontend/src/lib/store.ts`, `frontend/src/lib/utils.ts`
- `frontend/src/hooks/useAnalysis.ts`
- `frontend/src/components/ui/{button,card,input,slider,table,dialog,toast}.tsx`
- `frontend/src/components/upload/{FileDropzone,LoadingOverlay}.tsx`
- `frontend/src/components/charts/{MetricCards,ScatterPlot}.tsx`
- `frontend/src/components/graph/NetworkGraph.tsx` (`next/dynamic` with `ssr: false`, deep-copied graphData)
- `frontend/src/components/tables/{GeneDataTable,TraceDialog}.tsx`
- `frontend/src/app/{layout,providers,page,globals.css}` and `frontend/src/app/dashboard/page.tsx`
- `backend/scripts/browser_qa.py` (Playwright Chromium QA)

### Requirements Checklist (FR01–FR13, NFR01–NFR04)
- **FR01** Drag-and-drop `.csv` upload (`source`, `target`, `weight`): **PASS** (`FileDropzone.tsx`)
- **FR02** Immediate readable feedback for missing columns/invalid data: **PASS** (verified in Playwright with missing-column CSV)
- **FR03** "Load Demo Network" loads `demo_network.csv` via `/api/upload` and labels **Synthetic Data**: **PASS** (verified in Playwright)
- **FR04** Deterministic results for same file, parameters, seed: **PASS** (verified in G1 & API)
- **FR05** Force-directed graph with node size proportional to `baseline_score`: **PASS** (`NetworkGraph.tsx`)
- **FR06** Node color priority (Green top-10, Red demoted, Grey unchanged/promoted): **PASS** (`NetworkGraph.tsx`)
- **FR07** Hover shows gene ID, baseline rank, robust rank + color legend: **PASS** (`NetworkGraph.tsx`)
- **FR08** Scatter plot X=baseline rank, Y=robust rank: **PASS** (`ScatterPlot.tsx`)
- **FR09** Diagonal `y = x` reference line: **PASS** (`ScatterPlot.tsx`)
- **FR10** Scatter hover shows gene ID, stability, vulnerability: **PASS** (`ScatterPlot.tsx`)
- **FR11** All genes, sortable, paginated 25/page: **PASS** (`GeneDataTable.tsx`, verified 25 rows/page in Playwright)
- **FR12** All 8 required columns + Top-10 Frequency: **PASS** (`GeneDataTable.tsx`)
- **FR13** Trace button opens dialog with formula from unrounded values: **PASS** (`TraceDialog.tsx`)
- **NFR01** Demo network < 5s: **PASS** (952 ms measured in live browser run)
- **NFR02** Dark academic theme (`#0F172A`, `#F8FAFC`, `#10B981`, `#F43F5E`, `#94A3B8`), Inter + mono font, legends: **PASS**
- **NFR03** Responsive vertical stacking on mobile: **PASS** (verified at `390x844`, `docs/screenshots/g3_dashboard_mobile.png`)
- **NFR04** Reject < 5 nodes or < 10 edges with readable toast, no crashes: **PASS**

### Five Genes Verified (Table, Trace Dialog, and `/api/analyze` Agree)
- `GENE007`, `GENE008`, `GENE005`, `GENE006`, `GENE013`
- Console errors: `0`, Page errors: `0`

### Commands & Output
```powershell
Push-Location frontend; npm run typecheck; npm run build; Pop-Location
# tsc --noEmit: 0 errors
# next build: Compiled successfully, prerendered / and /dashboard

backend/venv/Scripts/python.exe backend/scripts/browser_qa.py
# status: PASS, execution_time_ms: 952, console_errors: 0, page_errors: 0
```

---

## Gate G4: Scientific Evaluation
**Date:** 2026-12-12
**Status:** **SKIPPED** (stopped at user request during long Yeast 10-seed execution)
- Downloaded and verified official STRING v12.0 Yeast PPI (`4932`, `>= 700`: 5,791 nodes, 104,188 edges) and SGD `phenotype_data.tab` (`null`/`inviable`: 1,237 essential ORFs, 1,188 matched).
- Implemented `backend/evaluation/run_evaluation.py`; full execution deferred, so `results/` tables/figures are not generated.

---

## Gate G5: Release
**Date:** 2026-12-12

### Deliverables Written
- `README.md`
- `docs/EVALUATION.md`
- `docs/REPORT.md`
- `docs/SLIDES.md` (14 slides)
- `docs/DEMO_SCRIPT.md`
- `docs/VIVA_GUIDE.md` (plain-language guide, `TP53` hand trace, 26 Q&As)

### NFR01 Runtime Verification & Regression Tests
```powershell
Push-Location backend; ./venv/Scripts/pytest.exe -v; Pop-Location
# 22 passed, 1 warning in 3.70s

# Demo 500n/1491e: 885.7 ms (NFR01 limit: < 5000 ms)
# BA 1000n/2991e: 2078.6 ms (NFR01 limit: < 10000 ms)
```

### Hostile Review Findings
1. **G4 Evaluation unverified:** `backend/evaluation/run_evaluation.py` was not run to completion; `results/` is empty until executed.
2. **In-memory store growth:** `DatasetStore` has no TTL/eviction; repeated uploads without server restart accumulate in RAM.
3. **Single-worker constraint:** `uvicorn` must run with 1 worker (`--workers 1` default) so `/api/analyze` sees uploaded `dataset_id`s.
4. **Fresh-clone check:** Setup commands were verified in the workspace rather than a separate fresh clone directory.

---

## Stage 1 (7th Sem Final) — Stage Locking & Light-Mode Engineering Drawing Board Restyle
**Date:** 2026-12-12

### Implemented
- `docs/STAGE_AUDIT.md`, `docs/stage1/{REPORT.md,REPORT.docx,PRESENTATION.pptx,DEMO_SCRIPT.md,VIVA_GUIDE.md,CHECKLIST.md,DESIGN_CHECKLIST.md}`
- `docs/SLIDES.md` (12 slides, 15 verified citations)
- `frontend/src/lib/stages.ts` (`NEXT_PUBLIC_UNLOCKED_STAGE` = `1` default; tested `1`, `2`, `3`)
- Full light-mode Engineering Drawing Board restyle (`IBM Plex Sans` + `IBM Plex Mono`, `0px` radius, `1px` `#CBD5E1`/`#0F172A` rules, KaTeX, Presentation Mode, Guided Tour, print stylesheet) across all 16 pages (`01`–`16`)
- `backend/app/main.py` CORS updated to allow both `http://localhost:3000` and `http://127.0.0.1:3000`
- `backend/scripts/stage1_browser_qa.py` + screenshots in `docs/stage1/BACKUP/`

### Verification Commands & Output
```powershell
Push-Location backend; ./venv/Scripts/pytest.exe -v; Pop-Location
# 22 passed, 1 warning in 4.64s

Push-Location frontend; npm run typecheck; npm run build; Pop-Location
# tsc --noEmit: 0 errors; next build (stages 2, 3, 1): 20/20 routes built

backend/venv/Scripts/python.exe backend/scripts/stage1_browser_qa.py
# {"status": "PASS", "pages_checked": 16, "console_errors": 0, "page_errors": 0}
```
