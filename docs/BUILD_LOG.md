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
