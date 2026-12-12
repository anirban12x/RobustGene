# RobustGene: 7th Semester Final Project Report

**Title:** Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis  
**Team:** Group 14 — Angan Nath (13000123011), Anirban Bandyopadhyay (13000123012), Anwesha Bhattacharya (13000123020), Priyobrata Mondal (13000123062)  
**Institution:** Department of Computer Science and Engineering, Techno Main Salt Lake, Kolkata – 700 091  
**Project Guide:** Dr. Tapan Chowdhury  
**Stage:** 7th Semester Final Evaluation (Stage 1)  

---

## Abstract
Network-based gene prioritization methods such as PageRank rank candidate genes from observed protein–protein interaction (PPI) topology alone. However, experimental PPI networks contain false-positive interactions, missing edges (false negatives), and literature bias toward well-studied hubs. Consequently, a single deterministic PageRank score gives no indication of whether a gene's top ranking is structurally stable or an artifact of noise or dependence on one hub. **RobustGene** is a reproducible, full-stack framework (FastAPI + Next.js 14) that quantifies per-gene reliability using two complementary perturbation models: **Stochastic Weight & Interaction (SWI)** perturbation, which measures rank stability and top-10 frequency across seeded edge perturbations, and **Attack on Perturbed Targets (APT)**, which removes one top-ranked hub at a time to measure hub-dependence vulnerability. These combine into a heuristic **Robust Score**, `PR(v) × Stability(v) × (1 − Vulnerability(v))`. Because early synthetic tests on 300-node networks showed perturbation variants recovering clean-truth genes comparably to PageRank rather than clearly outperforming it, RobustGene's contribution is framed honestly as **measuring how reliable gene rankings are**; comparative superiority on real Yeast PPI data is scheduled for the 8th semester.

---

## 1. Introduction
Identifying essential or disease-associated genes from high-throughput interactomes is a central problem in computational systems biology. Experimental knockout screens are costly and time-consuming, motivating topological prioritization methods grounded in the centrality-lethality rule (Jeong et al., 2001). While global random-walk methods such as PageRank (Page et al., 1999) and Random Walk with Restart (Köhler et al., 2008) propagate importance beyond immediate neighbors, they produce point estimates without reliability diagnostics. RobustGene addresses this gap by exposing per-gene rank stability, top-10 frequency, and single-hub vulnerability in an auditable, deterministic web application.

---

## 2. Literature Review
Thirteen-plus peer-reviewed sources were opened and verified:

1. **Page, L., Brin, S., Motwani, R., & Winograd, T. (1999).** *The PageRank Citation Ranking: Bringing Order to the Web.* Stanford InfoLab Technical Report. — Introduces global random-walk centrality with damping factor `d` to guarantee convergence.
2. **Barabási, A.-L., & Albert, R. (1999).** *Emergence of scaling in random networks.* *Science*, 286(5439), 509–512. — Establishes power-law degree distributions and preferential attachment in complex networks.
3. **Albert, R., Jeong, H., & Barabási, A.-L. (2000).** *Error and attack tolerance of complex networks.* *Nature*, 406, 378–382 (`https://doi.org/10.1038/35019019`). — Demonstrates that scale-free networks tolerate random failures yet fragment under targeted hub removal.
4. **Jeong, H., Mason, S. P., Barabási, A.-L., & Oltvai, Z. N. (2001).** *Lethality and centrality in protein networks.* *Nature*, 411, 41–42 (`https://doi.org/10.1038/35075138`). — Establishes the centrality-lethality rule in *S. cerevisiae* PPI networks.
5. **Costenbader, E., & Valente, T. W. (2003).** *The stability of centrality measures when networks are sampled.* *Social Networks*, 25(4), 283–307. — Shows that centrality rankings degrade unevenly under missing edges/nodes, motivating stability checks.
6. **Morrison, J. L., Breitling, R., Higham, D. J., & Gilbert, D. R. (2005).** *GeneRank: using search engine technology for the analysis of microarray experiments.* *BMC Bioinformatics*, 6, 233. — Adapts PageRank to biological networks by integrating prior interaction topology with expression changes.
7. **Köhler, S., Bauer, S., Horn, D., & Robinson, P. N. (2008).** *Walking the Interactome for Prioritization of Candidate Disease Genes.* *AJHG*, 82(4), 949–958 (`https://doi.org/10.1016/j.ajhg.2008.02.013`). — Shows Random Walk with Restart outperforms local neighborhood/shortest-path metrics under PPI noise.
8. **Hagberg, A. A., Schult, D. A., & Swart, P. J. (2008).** *Exploring Network Structure, Dynamics, and Function using NetworkX.* *SciPy 2008*, pp. 11–15. — Provides the Python graph library and sparse PageRank solver used in RobustGene.
9. **Lü, L., Zhang, Y.-C., Yeung, C. H., & Zhou, T. (2011).** *Leaders in Social Networks, the Delicious Case.* *PLoS ONE*, 6(6), e21202. — Introduces LeaderRank (ground-node stabilized random walk) for noise robustness without damping-factor tuning.
10. **Cherry, J. M., et al. (2012).** *Saccharomyces Genome Database: the genomics resource of budding yeast.* *Nucleic Acids Research*, 40(D1), D700–D705 (`https://doi.org/10.1093/nar/gkr1029`). — Curates `null`/`inviable` essentiality phenotypes for *S. cerevisiae* used in our Stage 2/3 benchmark plan.
11. **Li, M., Zhang, H., Wang, J., & Pan, Y. (2012).** *A new essential protein discovery method based on the integration of protein-protein interaction and gene expression data* (PeC). *BMC Systems Biology*, 6, 15. — Combines edge clustering coefficients with co-expression to reduce PPI false positives.
12. **Cowen, L., Ideker, T., Raphael, B. J., & Sharan, R. (2017).** *Network propagation: a universal amplifier of genetic associations.* *Nature Reviews Genetics*, 18, 551–562. — Unifies random walks, PageRank, and heat diffusion under network propagation.
13. **Zeng, X., et al. (2020).** *Network-based methods for predicting essential genes or proteins: a survey.* *Briefings in Bioinformatics*, 21(2), 566–583 (`https://doi.org/10.1093/bib/bbz032`). — Surveys topological and multi-omics essential-protein predictors and highlights high PPI false-positive/negative rates.
14. **Szklarczyk, D., et al. (2023).** *The STRING database in 2023: protein–protein association networks and functional enrichment analyses for any sequenced genome of interest.* *Nucleic Acids Research*, 51(D1), D638–D646 (`https://doi.org/10.1093/nar/gkac1000`). — Provides confidence-scored PPI networks (`0..1000`) for Yeast (`4932`).
15. **Li, Y., Zeng, M., Zhang, F., Wu, F.-X., & Li, M. (2023).** *DeepCellEss: cell line-specific essential protein prediction with attention-based interpretable deep learning.* *Bioinformatics*, 39(1), btac779 (`https://doi.org/10.1093/bioinformatics/btac779`). — Represents recent deep-learning essentiality prediction; requires multi-omics training data, whereas RobustGene focuses on unsupervised topological reliability.

---

## 3. Research Gap & Objectives
Existing methods either (a) output static topological scores (PageRank, LeaderRank, Degree) without per-gene uncertainty under edge noise or hub removal, or (b) require external multi-omics/training data (PeC, DeepCellEss). **Gap:** Researchers using PageRank on a single PPI network lack an interactive, deterministic diagnostic showing *which* top-ranked genes are stable under stochastic edge perturbations and independent of single hubs.

**Objectives (Stage 1 — 7th Final):**
1. Implement deterministic weighted PageRank, SWI, APT, and Robust Score in isolated Python modules.
2. Expose validated REST endpoints (`/api/health`, `/api/upload`, `/api/analyze`) with strict Pydantic schemas.
3. Deliver a light-theme, engineering-grade Stage 1 web application with stage locking (`NEXT_PUBLIC_UNLOCKED_STAGE=1`), 16 documentation/model pages, and an interactive Prototype on the 7-gene sample and 500-gene synthetic demo networks.

---

## 4. Requirements Summary
- **Stage 1 Active:** FR03 (demo network labeled synthetic), FR04 (reproducibility), FR05–FR07 (force-directed graph with green/red/grey rules and legend), FR08–FR10 (rank scatter plot + diagonal), FR11–FR13 (sortable paginated gene table + unrounded Trace dialog), NFR01–NFR04.
- **Gated for Stage 2 (8th Mid):** FR01–FR02 (custom CSV upload & validation UI), parameter sliders, KPI cards, real Yeast dataset (`STRING v12.0 >= 700` + `SGD`).
- **Gated for Stage 3 (8th Final):** Full multi-seed experiments, ablation comparisons, 95% CIs, and final evaluation report.

---

## 5. Methodology & Algorithms
Given an undirected weighted graph `G = (V, E, W)` with `N = |V|` nodes and `M = |E|` edges:
1. **Graph Construction (`graph_builder.py`):** Validates `source, target, weight`, strips IDs, defaults missing weight to `1.0`, rejects non-numeric/non-finite/non-positive weights, drops self-loops, merges duplicate edges by `max(weight)`, enforces `N >= 5, M >= 10`.
2. **Baseline PageRank (`pagerank_engine.py`):** `nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)`. Ranks `1..N` descending after rounding to 12 decimals; ties broken alphabetically by gene ID.
3. **SWI (`perturbation.py`):** For `k = 1..K`, creates `rng = default_rng(seed + k)` on `G.copy()`, selects `max(1, round(p * M))` edges from a sorted edge list, and removes or reweights (`Uniform(0.5, 1.5)`) each with probability `0.5`. Computes `Stability(v) = clip(1 - std(Rank_k(v)) / N, 0, 1)` (`ddof=0`) and `top10_frequency(v)`. For `M > 20,000`, `K` is capped at `30`.
4. **APT (`perturbation.py`):** Selects `min(N - 1, 100, max(5, ceil(top_k_fraction * N)))` top hubs. Removes **one hub `h` at a time** (removing all hubs at once would force hubs to score 0 by construction), computes `expected_h(i) = PR(i) / (1 - PR(h))`, `change_h(i) = |PR_h(i) - expected_h(i)| / expected_h(i)`, and `Vulnerability(i) = min(1, mean_{h != i} change_h(i))` (without min-max scaling, which would artificially force one gene to 0).
5. **Robust Score (`scoring.py`):** `RobustScore(v) = PR(v) * Stability(v) * (1 - Vulnerability(v))`.

**Complexity:** Baseline `O(I(V + E))`, SWI `O(K · I(V + E))`, APT `O(h · I(V + E))`, where `I` is PageRank iterations and `h` is hub count.

---

## 6. System Design & Architecture
- **Backend:** Python 3.11.9, FastAPI, Uvicorn, NetworkX, NumPy, SciPy, Pandas, Pydantic. `/api/analyze` is declared as synchronous `def` so FastAPI executes it in a threadpool without blocking the event loop.
- **Frontend:** Next.js 14 (App Router), TypeScript (strict), Tailwind CSS, Shadcn UI (0px radius, light mode only), IBM Plex Sans & IBM Plex Mono, KaTeX, Recharts, `react-force-graph-2d` (`next/dynamic`, `ssr: false`, deep-copied graph data), Zustand, Axios.
- **Stage Locking:** Single config (`frontend/src/lib/stages.ts`) driven by `NEXT_PUBLIC_UNLOCKED_STAGE` (`1`, `2`, `3`; default `1`).

---

## 7. Project Plan (4 Evaluations)
- **7th Sem Midterm (Done):** Literature, problem analysis, existing work, research gap, requirements.
- **7th Sem Final (Current — Stage 1):** Verified 15-paper review, methodology, architecture, algorithms, deterministic Stage 1 prototype, light-theme 16-page documentation site, unit & API tests (`22/22` passing).
- **8th Sem Midterm (Stage 2):** Unlock custom CSV upload, parameter sliders, KPI cards, and initial Yeast (`STRING v12.0 >= 700` + `SGD`) runs.
- **8th Sem Final (Stage 3):** Full multi-seed synthetic + Yeast benchmarks, ablations (`Degree`, `PageRank`, `PR×Stability`, `PR×(1−Vuln)`, `Robust Score`, `Mean PageRank`), 95% CIs, and final comparative report.

---

## 8. References
*(All 15 references listed in Section 2 were opened and verified via web/DOI lookup.)*
