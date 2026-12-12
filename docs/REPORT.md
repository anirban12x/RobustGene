# RobustGene: Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis

**Authors:** Group 14 — Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal  
**Project Guide:** Dr. Tapan Chowdhury  
**Semester:** 7th Semester Final-Year Project

---

## Abstract
Network-based gene prioritization algorithms such as PageRank rank candidate genes from observed protein–protein interaction (PPI) topology alone. However, biological interaction networks are noisy, incomplete, and skewed toward well-studied hubs, which raises a practical question: *how reliable is a PageRank ranking under network noise, and which top-ranked genes can be trusted?* RobustGene is a reproducible full-stack software framework (FastAPI + Next.js 14) that quantifies per-gene reliability using two complementary perturbation tests: **Stochastic Weight & Interaction (SWI)** perturbation to measure rank stability and top-10 frequency, and **Attack on Perturbed Targets (APT)** single-hub removal to measure hub dependence (vulnerability). These combine into a heuristic **Robust Score**, `PR(v) × Stability(v) × (1 − Vulnerability(v))`. Every step is deterministic for a fixed random seed, verified by 22 automated unit and API tests, and validated end-to-end in a real Chromium browser in under 1 second on the 500-node synthetic demo network. The multi-seed scientific evaluation suite (`backend/evaluation/run_evaluation.py`) is implemented against synthetic scale-free graphs and official STRING v12.0 Yeast PPI + SGD essential gene data, with full execution deferred per project instructions.

---

## 1. Problem Statement
Protein–protein interaction networks suffer from false negatives (unmapped interactions), false positives (experimental noise), and study bias (well-studied proteins accumulate more recorded edges). Standard PageRank outputs a single point estimate of centrality without uncertainty bounds. Without perturbation diagnostics, researchers cannot distinguish a genuinely central gene from one whose rank collapses when 10% of edges are noisy or when a single dominant hub is removed.

---

## 2. Related Work
1. **PageRank (Page et al., 1999):** Lawrence Page, Sergey Brin, Rajeev Motwani, and Terry Winograd introduced PageRank (*The PageRank Citation Ranking: Bringing Order to the Web*, Stanford InfoLab, 1999) as a random-surfer stationary distribution over a link graph with damping factor `d` to guarantee convergence and prevent dead-end traps.
2. **GeneRank (Morrison et al., 2005):** Morrison, Breitling, Higham, and Gilbert (*BMC Bioinformatics*, 2005) adapted PageRank to biological networks, combining prior interaction networks (GO/co-expression) with experimental expression fold-changes so biologically interconnected genes are prioritized over isolated noise.
3. **STRING Database (Szklarczyk et al., 2023):** Szklarczyk et al. (*Nucleic Acids Research*, 51(D1):D638–D646, 2023; DOI: `10.1093/nar/gkac1000`) provide confidence-scored protein–protein association networks (`0..1000`) integrating experimental, co-expression, database, and text-mining evidence, making Yeast (*S. cerevisiae*, taxon `4932`) a standard benchmark when paired with Saccharomyces Genome Database (SGD) null-mutant essentiality phenotypes.

---

## 3. Method
Given an undirected weighted graph `G = (V, E, W)` with `N = |V|` nodes and `M = |E|` edges:
1. **Graph Construction (`graph_builder.py`):** Validates `source, target, weight` columns, strips gene IDs, defaults empty weights to `1.0`, rejects non-numeric/non-finite/non-positive weights, drops self-loops, merges duplicate undirected edges by maximum weight, and enforces `5 <= N <= 5000`, `10 <= M <= 50000` (API upload limits).
2. **Baseline PageRank (`pagerank_engine.py`):** Computes `nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)`. Ranks are assigned descending (`1 = highest`) after rounding scores to 12 decimals and breaking ties alphabetically by gene ID.
3. **Stochastic Perturbation — SWI (`perturbation.py`):** For `k = 1 .. K`, creates `rng = default_rng(seed + k)`, copies `G`, selects `max(1, round(p * M))` edges without replacement from a canonically sorted edge list, and with equal probability removes each edge or multiplies its weight by `Uniform(0.5, 1.5)`. Computes `Stability(v) = clip(1 - std(Rank_k(v)) / N, 0, 1)` (population std, `ddof=0`) and `top10_frequency(v)`. For `M > 20,000`, `K` is capped at `30`.
4. **Targeted Hub Removal — APT (`perturbation.py`):** Selects `h_count = min(N - 1, 100, max(5, ceil(top_k_fraction * N)))` top baseline hubs. Removes one hub `h` at a time, recomputes PageRank `PR_h(i)`, and measures normalized shift `|PR_h(i) - expected_h(i)| / expected_h(i)` where `expected_h(i) = PR(i) / (1 - PR(h))`. `Vulnerability(i) = min(1, mean_h change_h(i))`.
5. **Robust Score (`scoring.py`):** `RobustScore(v) = PR(v) * Stability(v) * (1 - Vulnerability(v))`.

---

## 4. System Architecture
- **Backend (`backend/`):** Python 3.11.9, FastAPI, Uvicorn, NetworkX, NumPy, SciPy, Pandas, Pydantic. Algorithms live in `backend/app/algorithms/` completely independent of FastAPI. CPU-heavy `/api/analyze` is declared as synchronous `def` so FastAPI runs it in a threadpool without blocking the event loop.
- **Frontend (`frontend/`):** Next.js 14 (App Router), TypeScript (strict), Tailwind CSS, Shadcn UI, Zustand, React Query, Axios, Recharts, and `react-force-graph-2d` (dynamically imported with `ssr: false` and deep-copied graph data).

---

## 5. Verification & Results
- **Algorithm Unit Tests (`backend/test_algo.py`):** 11/11 passing (`pytest`), including `02_Algorithms.md` Section 10 reference check (within `0.001`), seed determinism, bounds `[0, 1]`, immutability of base graph, star graph, symmetric cycle tie-breaking, duplicate edges, self-loops, isolated nodes, held-out retention, and large-graph cap.
- **API Integration Tests (`backend/test_api.py`):** 11/11 passing (`pytest`), covering `/api/health`, `/api/upload`, `/api/analyze`, and error codes `400`, `404`, `413`, `422`, `500`.
- **Browser & Performance Verification:** Verified in headless Chromium via Playwright (`docs/screenshots/`) with 0 console/page errors, desktop (`1440x900`) and mobile (`390x844`) layouts, and 5-gene agreement across API, table, and Trace dialog. Measured runtimes: `885.7 ms` on the 500-node/1,491-edge synthetic demo network and `2,078.6 ms` on a 1,000-node/2,991-edge Barabási–Albert graph (both well within NFR01's 5s and 10s limits).
- **Scientific Evaluation Status:** `backend/evaluation/run_evaluation.py` and official STRING v12.0 + SGD datasets are prepared and verified (`docs/EVALUATION.md`), but full multi-seed execution was skipped per user instruction; therefore no comparative ranking claims are made.

---

## 6. Limitations
1. **Literature/study bias:** Well-studied proteins have more recorded interactions in public PPI databases like STRING.
2. **Essentiality as a proxy:** Essential genes (`null`/`inviable` in SGD) are only an imperfect proxy for biological or disease importance.
3. **Simulated vs. real noise:** Uniform random edge removal/reweighting in SWI does not capture structured experimental false-positive/false-negative biases.
4. **Undirected representation:** Treating interactions as undirected loses signaling directionality (kinase → substrate, TF → target).

---

## 7. Future Work
1. Run `backend/evaluation/run_evaluation.py` to completion to populate `results/` tables and figures with 95% CIs across synthetic and Yeast benchmarks.
2. Extend `graph_builder.py` and `pagerank_engine.py` to support directed regulatory networks (`nx.DiGraph`).
3. Evaluate degree-normalized centrality baselines and personalized PageRank seeded by known disease-gene sets.
