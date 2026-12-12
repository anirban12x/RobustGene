# RobustGene 5-Minute Live Demo Script (`docs/DEMO_SCRIPT.md`)

## Pre-Demo Checklist (2 minutes before presentation)
1. Start backend in Terminal 1:
   ```powershell
   cd backend
   .\venv\Scripts\uvicorn.exe app.main:app --port 8000
   ```
2. Start frontend in Terminal 2:
   ```powershell
   cd frontend
   npm run start
   ```
3. Open `http://localhost:3000` in Chrome/Edge at `1440x900` (keep DevTools closed or open Console tab to show 0 errors).

---

## Walkthrough Timeline (5 Minutes)

### Minute 0:00–1:00 — Problem & Upload Page (`/`)
- **Say:** "PageRank ranks genes from a static network topology, but biological PPI networks are noisy and incomplete. RobustGene measures how stable each gene's rank is under random edge noise (SWI) and how dependent it is on top hubs (APT)."
- **Do:** Point out the drag-and-drop CSV upload (`source, target, weight`) and the 5 deterministic parameter controls (`damping_factor=0.85`, `perturbation_rate=10%`, `num_variants=50`, `top_k_fraction=5%`, `seed=42`).
- **Do:** Click **Load Demo Network (Synthetic Data)**. Show the `demo_network.csv` badge (`SYNTHETIC DATA`, `500 nodes · 1491 edges`).

### Minute 1:00–1:45 — Execution & Loading Overlay
- **Do:** Click **Run Analysis**.
- **Say:** "The backend runs in a threadpool, logs the seed (`42`), and executes baseline PageRank, 50 SWI trials, and 25 single-hub APT attacks in under 1 second."
- **Do:** Point out the 5-stage indeterminate loading overlay before `/dashboard` opens.

### Minute 1:45–3:15 — Dashboard Visuals (`/dashboard`)
- **Do:** Point to **Zone 1 (KPI Cards)**: Spearman correlation (`0.9974`), Top-10 overlap (`100.0%`), Average stability (`0.9304`), and Execution time (`0.89s`–`0.95s`).
- **Do:** Point to **Zone 2 (Network Topology)**: explain the color rules (Green = Robust Top 10, Red = Demoted, Grey = Unchanged/Promoted outside top 10) and hover over a green hub node to show its ID, baseline rank, and robust rank.
- **Do:** Point to **Zone 3 (Scatter Plot)**: explain the `y = x` diagonal—dots above were demoted, dots below were promoted—and hover over a point to show `Stability` and `Vulnerability`.

### Minute 3:15–4:30 — Traceability & Error Handling
- **Do:** Scroll to **Zone 4 (Gene Traceability Table)** (25 rows/page, sortable). Click **Trace** on `GENE007` to open the Trace Dialog.
- **Say:** "Every score is auditable: `baseline_score × stability_score × (1 − vulnerability_score) = robust_score`, computed from unrounded values."
- **Do:** Close the dialog, click **New Analysis**, and briefly show that uploading a malformed CSV triggers a clean `400` error banner without crashing.

### Minute 4:30–5:00 — Honest Scope & Q&A Transition
- **Say:** "RobustGene does not claim its heuristic automatically beats PageRank on every dataset; its contribution is reproducible, per-gene reliability measurement."

---

## Backup Plan (If Live Server or Browser Fails)
1. **If backend/frontend won't start:** Show the verified Playwright screenshots in `docs/screenshots/`:
   - `g3_upload_desktop.png`
   - `g3_dashboard_desktop.png`
   - `g3_trace_dialog.png`
   - `g3_dashboard_mobile.png`
2. **If UI fails during demo:** Run `cd backend && ./venv/Scripts/pytest.exe -v` in terminal to demonstrate all 22 algorithm and API tests passing in ~3.7 seconds.
