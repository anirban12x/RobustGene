# RobustGene Presentation Slides (`docs/SLIDES.md`)

---

## Slide 1: Title
**RobustGene: Reliable Gene Prioritization in Noisy Biological Networks**  
- 7th Semester Final-Year Project — Group 14  
- Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal  
- Guide: Dr. Tapan Chowdhury  

---

## Slide 2: Motivation & Research Question
- **Context:** Network-based prioritization (PageRank) ranks genes from PPI topology.
- **Problem:** PPI networks are noisy, incomplete, and biased toward well-studied hubs.
- **Core Question:** *How reliable is PageRank gene prioritization when the network is noisy, and which top genes can be trusted?*

---

## Slide 3: Project Position & Honest Scope
- RobustGene is a **reliability measurement framework**, not a magic ranking booster.
- Early synthetic tests showed perturbation variants recover clean-truth genes comparably to PageRank, not clearly better.
- **Contribution:** Quantifies per-gene **Stability**, **Vulnerability**, and **Top-10 Frequency** alongside baseline PageRank.

---

## Slide 4: System Architecture
- **Backend:** Python 3.11, FastAPI, NetworkX, NumPy, SciPy, Pandas, Pydantic.
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn UI, Zustand, Recharts, `react-force-graph-2d`.
- **Design Principle:** Algorithms isolated in `backend/app/algorithms/`; synchronous `def` endpoints run in FastAPI's threadpool.

---

## Slide 5: Graph Construction & Validation
- Input: CSV (`source`, `target`, `weight`).
- Strips IDs, defaults missing weights to `1.0`, rejects negative/non-numeric/non-finite weights.
- Drops self-loops, merges duplicate undirected edges by `max(weight)`.
- Enforces `5 <= N <= 5,000` and `10 <= M <= 50,000` (5 MB upload cap).

---

## Slide 6: Baseline PageRank & Deterministic Ranking
- Weighted undirected PageRank: `nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)`.
- Scores rounded to 12 decimals before sorting; ties broken alphabetically by gene ID.
- Guarantees identical results for identical inputs, parameters, and seed.

---

## Slide 7: Stochastic Perturbation (SWI)
- Runs `K` seeded trials (`rng = default_rng(seed + k)`).
- Each trial selects `max(1, round(p * M))` edges and removes or reweights (`Uniform(0.5, 1.5)`) with 50/50 probability.
- **Stability:** `clip(1 - std(Rank_k) / N, 0, 1)` (`ddof=0`).
- **Top-10 Frequency:** Fraction of trials where gene ranks in top `min(10, N)`.

---

## Slide 8: Targeted Hub Removal (APT)
- Selects top `min(N - 1, 100, max(5, ceil(top_k_fraction * N)))` hubs.
- Removes **one hub `h` at a time** (never all hubs at once).
- Compares `PR_h(i)` against `expected_h(i) = PR(i) / (1 - PR(h))`.
- **Vulnerability:** `min(1, mean_h |PR_h(i) - expected_h(i)| / expected_h(i))`.

---

## Slide 9: Robust Score & Traceability
- `RobustScore(v) = PR(v) × Stability(v) × (1 − Vulnerability(v))`.
- Every gene in the UI has a **Trace** button showing the exact unrounded calculation and rank change.

---

## Slide 10: Live Application Walkthrough
- **Upload Page (`/`):** Drag-and-drop CSV or **Load Demo Network (Synthetic Data)** (500 nodes, 1,491 edges), 5 parameter controls.
- **Dashboard (`/dashboard`):**
  - 4 KPI cards (Spearman, Top-10 Jaccard, Avg Stability, Execution Time)
  - Interactive Force-Directed Graph + Baseline vs. Robust Rank Scatter Plot
  - Sortable, paginated (25/page) Gene Traceability Table

---

## Slide 11: Verification & Performance
- **22/22 `pytest` tests pass** (11 algorithm unit tests + 11 FastAPI integration tests covering `400/404/413/422/500`).
- **Browser QA (Playwright Chromium):** 0 console errors, 0 page errors, desktop (`1440×900`) & mobile (`390×844`) verified.
- **Measured Runtimes (NFR01):** `885.7 ms` (500-node demo, limit 5s); `2,078.6 ms` (1,000-node/2,991-edge BA graph, limit 10s).

---

## Slide 12: Scientific Evaluation Setup
- **Synthetic:** 30 BA-300 graphs × 3 noise types × 3 rates (10%, 20%, 30%) comparing 6 methods.
- **Real Data:** STRING v12.0 Yeast (`>= 700`: 5,791 nodes, 104,188 edges) vs. SGD `null`/`inviable` essential ORFs (1,188 matched).
- **Status:** `backend/evaluation/run_evaluation.py` and datasets are ready; full multi-seed run skipped to prioritize release deliverables.

---

## Slide 13: Limitations & Honest Claims
- Well-studied proteins have more recorded interactions (literature bias).
- Essentiality is only a proxy for biological importance.
- Simulated edge noise ≠ real experimental noise.
- Undirected edges lose signaling directionality.

---

## Slide 14: Conclusion & Future Work
- **Delivered:** Reproducible, deterministic, tested full-stack reliability framework.
- **Future Work:** Complete the 10-seed Yeast evaluation run (`results/`), support directed regulatory graphs (`DiGraph`), and test disease-gene seeded Personalized PageRank.
