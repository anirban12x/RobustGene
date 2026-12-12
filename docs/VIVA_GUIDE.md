# RobustGene Viva Guide (`docs/VIVA_GUIDE.md`)

## 1. The Whole Project in Plain Language
Imagine you are trying to find the most important genes in a biological network using Google's PageRank algorithm. PageRank works well when the network is clean, but real biological interaction networks (like protein–protein interaction maps) have missing links, false links, and a few famous "hub" proteins that almost everything connects to.

**RobustGene** asks: *If we shake the network slightly (add/remove/reweight random edges) or knock out one major hub at a time, does a top-ranked gene stay near the top, or does its rank collapse?*
- **SWI (Stochastic perturbation)** shakes the edges `K` times and measures **Stability** (how consistent a gene's rank is) and **Top-10 Frequency** (how often it stays in the top 10).
- **APT (Targeted hub removal)** removes one top hub at a time and measures **Vulnerability** (how much a gene's score depends on those hubs, after adjusting for the normal score redistribution).
- **Robust Score** multiplies `PageRank × Stability × (1 − Vulnerability)` to give a reliability-adjusted score, while showing every intermediate number in an interactive dashboard.

---

## 2. One Gene Traced by Hand (`TP53` in the 7-Gene Sample Network)

Using the Sample CSV from `01_Architecture.md` Section 8 (7 genes: `TP53, EP300, EGFR, GRB2, MDM2, BRCA1, SOS1`; 10 undirected weighted edges) and default parameters (`d=0.85, p=0.10, K=50, top_k_fraction=0.05, seed=42`):

1. **Graph Construction:** 7 nodes (`N=7`), 10 edges (`M=10`). `TP53` connects to `MDM2 (0.99)`, `EP300 (0.95)`, `BRCA1 (0.90)`, and `EGFR (0.60)`. Total incident weight = `3.44`.
2. **Baseline PageRank (`d=0.85`):** Running weighted PageRank gives `PR(TP53) = 0.195969` (Rank `#1` of 7).
3. **SWI (`K=50, p=0.10, seed=42`):** In each of 50 trials, `max(1, round(0.10 * 10)) = 1` edge is randomly removed or reweighted by `Uniform(0.5, 1.5)`. Because `TP53` has 4 strong edges, removing/reweighting 1 edge barely moves its rank from `#1`, giving high `Stability(TP53)` (near `1.0`) and `Top-10 Frequency = 100%` (since `min(10, 7) = 7`).
4. **APT (`num_hubs = min(6, 100, max(5, ceil(0.05 * 7))) = 5`):** The 5 hubs are `TP53, EP300, EGFR, GRB2, MDM2`.
   - When `TP53` itself is removed, `h = TP53` is skipped for `TP53`.
   - For each of the other 4 hubs `h ∈ {EP300, EGFR, GRB2, MDM2}`:
     `expected_h(TP53) = PR(TP53) / (1 - PR(h))`
     `change_h(TP53) = |PR_h(TP53) - expected_h(TP53)| / expected_h(TP53)`
   - Averaging `change_h(TP53)` over those 4 hubs gives `Vulnerability(TP53) = 0.109202` (≈ `0.109`).
5. **Robust Score:**  
   `RobustScore(TP53) = 0.195969 × Stability(TP53) × (1 − 0.109202)`  
   In the UI, clicking **Trace** displays this exact unrounded multiplication rounded for readability.

---

## 3. 26 Likely Examiner Questions & Honest Answers

1. **Why not just use Degree Centrality instead of PageRank?**  
   Degree only counts direct neighbors; PageRank accounts for *who* those neighbors are (a connection to a central gene carries more weight than a connection to a leaf).
2. **Does Robust Score beat PageRank?**  
   We do not claim it beats PageRank. Early synthetic tests showed perturbation variants recover clean-truth genes about as well as PageRank, not clearly better. Our contribution is per-gene reliability measurement.
3. **Why did you remove one hub at a time in APT instead of all hubs at once?**  
   Removing all hubs at once would assign hubs vulnerability `1.0`, forcing their Robust Score to `0` and pushing the most central genes to the bottom by construction.
4. **Why divide by `expected = PR(i) / (1 - PR(h))` in APT?**  
   Removing node `h` redistributes `PR(h)` across the remaining `N - 1` nodes, inflating everyone's score. Dividing by `expected` removes that baseline scaling effect so we measure true structural dependence.
5. **Why is `Stability = clip(1 - std(Rank_k) / N, 0, 1)`?**  
   Dividing rank standard deviation by `N` normalizes it to `[0, 1]` across graphs of different sizes. On large graphs, most genes stay near `1.0`, which is an honest limitation of dividing by `N`.
6. **Is `top10_frequency` used in the Robust Score formula?**  
   No. It is reported to the user as an interpretable reliability metric, not multiplied into `RobustScore`.
7. **How do you guarantee reproducibility?**  
   Every SWI trial `k` uses an isolated `numpy.random.default_rng(seed + k)` with a canonically sorted edge list, and PageRank ties are broken alphabetically by gene ID after rounding to 12 decimals.
8. **Why round to 12 decimals before sorting?**  
   Floating-point power iteration can differ at `1e-15` between runs or platforms; rounding to 12 decimals prevents arbitrary tie-breaks while preserving real score differences.
9. **What happens if a node becomes isolated during SWI?**  
   NetworkX's `pagerank` handles dangling/isolated nodes by teleporting uniformly across all `N` nodes, so all genes still receive finite, positive scores.
10. **Why cap `K` at 30 when `M > 20,000`?**  
    Running 200 PageRank iterations on 50,000+ edges would exceed interactive web timeouts. Capping at 30 keeps runtime bounded, is logged, and is reported to the user via `num_variants_used`.
11. **Why declare `/api/analyze` as `def` instead of `async def` in FastAPI?**  
    PageRank and SWI are CPU-bound; `async def` would block FastAPI's asyncio event loop. Plain `def` runs in FastAPI's threadpool.
12. **How do you handle duplicate edges like `A,B,0.3` and `B,A,0.9`?**  
    The graph is undirected, so `graph_builder.py` keeps the maximum weight (`0.9`) and drops self-loops (`A,A`).
13. **What if a CSV has missing weights vs. negative or text weights?**  
    Empty weight cells default to `1.0`. Negative, zero, `NaN`, `inf`, or non-numeric weights are rejected with HTTP `400`.
14. **Why is the demo network labeled "Synthetic Data"?**  
    `demo_network.csv` is generated by `barabasi_albert_graph(500, 3, seed=42)` with uniform random weights—it is not real biological data, so labeling it prevents misinterpretation.
15. **How does `react-force-graph-2d` avoid corrupting React/Zustand state?**  
    It is loaded via `next/dynamic` (`ssr: false`) and receives deep-copied `nodes` and `links` arrays because the library mutates link endpoints into node object references.
16. **What happens if the backend restarts while the user is on `/`?**  
    Graphs are stored in memory (`dataset_store.py`). `/api/analyze` returns `404`, and the frontend clears the stale `datasetId` and asks the user to re-upload.
17. **What are the real-world datasets you prepared for evaluation?**  
    STRING v12.0 Yeast PPI (`combined_score >= 700`: 5,791 nodes, 104,188 edges) and SGD `phenotype_data.tab` (`null`/`inviable` ORFs: 1,188 matched essential genes).
18. **Why wasn't the full 10-seed Yeast evaluation run completed here?**  
    Each Yeast PageRank call takes ~0.54s, making the full 10-seed + 270-graph suite ~15+ minutes; the user instructed us to skip the long run and complete the release deliverables. The script `backend/evaluation/run_evaluation.py` is ready to run anytime.
19. **What happens if PageRank fails to converge?**  
    `pagerank_engine.py` raises `PageRankConvergenceError`, which `/api/analyze` maps to HTTP `500` with a clear error message.
20. **How did you test error handling in the API?**  
    `backend/test_api.py` tests `400` (empty, missing columns, negative/text weights, too few edges), `404` (unknown `dataset_id`), `413` (> 5 MB file), `422` (out-of-range parameters), and `500` (mocked convergence failure).
21. **How fast is the application on the demo network and on 1,000 nodes?**  
    Measured: `885.7 ms` on the 500-node/1,491-edge demo network (under 5s NFR01) and `2,078.6 ms` on a 1,000-node/2,991-edge BA graph (under 10s NFR01).
22. **Why use population standard deviation (`ddof=0`) in Stability?**  
    `02_Algorithms.md` Section 4 defines $\sigma(v) = \sqrt{\frac{1}{K}\sum (Rank_k - \overline{Rank})^2}$, which is `ddof=0`.
23. **What is a key limitation of using STRING + SGD essential genes?**  
    Well-studied proteins have more recorded interactions in STRING, and essentiality is only one proxy for biological importance.
24. **Why doesn't RobustGene support directed graphs yet?**  
    PPI networks in STRING are undirected associations; supporting directed regulatory/signaling networks is planned future work.
25. **Why does the Trace Dialog compute from unrounded values?**  
    Rounding intermediate values before multiplying introduces display-vs-result discrepancies; computing unrounded and rounding only for display keeps the math exact.
26. **Does the app work offline after installation?**  
    Yes. `demo_network.csv` is bundled in `frontend/public/`, `next build` bundles frontend assets locally, and FastAPI runs locally on port 8000.
