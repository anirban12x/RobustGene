# RobustGene Stage 1 Demo Script (3-Minute & 5-Minute)

## Setup Before Presenting
1. Terminal 1: `cd backend && .\venv\Scripts\uvicorn.exe app.main:app --port 8000`
2. Terminal 2: `cd frontend && npm run start` (with `NEXT_PUBLIC_UNLOCKED_STAGE=1`, default)
3. Browser at `http://localhost:3000` (`1366x768` or `1440x900`).

---

## 3-Minute Evaluator Walkthrough (Who Clicks What)

- **0:00–0:40 | Overview (`01 Overview`) — Presenter 1:**
  - Show the left numbered sidebar (`01`–`16`) and the top bar stage switcher (**7th Final** active; **8th Mid** and **8th Final** locked).
  - Explain the problem: PPI networks are noisy and hub-skewed; PageRank gives no reliability score.
  - Click **8th Mid** briefly to show the *"Scheduled for this evaluation"* lock card, then close it.

- **0:40–1:30 | Research & Algorithms (`03`, `04`, `10`) — Presenter 2:**
  - Click **04 Research Gap** in the sidebar: show the comparison matrix of existing work vs. RobustGene.
  - Click **10 Algorithms**: step through the **Step / Pause / Reset** visual on the 7-gene sample network (Baseline → SWI → APT → Robust Score) and show `TP53` (`PR = 0.196, Vuln = 0.109`).

- **1:30–2:35 | Stage 1 Prototype (`11 Prototype`) — Presenter 3:**
  - Click **11 Prototype** (labeled **Early prototype: illustrative data**).
  - Point out read-only default parameters (`d=0.85, p=0.10, K=50, top_k=5%, seed=42`).
  - Select **Synthetic Demo Network (500 genes)** and click **Run Prototype**.
  - On results: show the light-mode Network Topology (Green = Top 10, Red = Demoted, Grey = Other), the Baseline vs. Robust Rank Scatter Plot, and click **Trace** on `GENE007` in the Gene Table to show the unrounded formula.

- **2:35–3:00 | Project Plan & Honest Scope (`13 Project Plan`) — Presenter 4:**
  - Click **13 Project Plan**: show the 4-evaluation timeline (7th Mid done, 7th Final current, 8th Mid & 8th Final planned).
  - State clearly: RobustGene measures reliability; superiority over PageRank is an open empirical test for the 8th semester.

---

## Backup Plan
- If live servers fail, use **Present** mode offline (all fonts, KaTeX, and diagrams are bundled) or show `docs/stage1/BACKUP/` screenshots and run `cd backend && .\venv\Scripts\pytest.exe -v` (`22/22` passing).
