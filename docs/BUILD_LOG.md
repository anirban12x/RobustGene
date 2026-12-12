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
