# RobustGene: 7th Semester Final Presentation (`docs/SLIDES.md`)

---

## Slide 1: Title
**RobustGene: Reliable Gene Prioritization in Noisy Biological Networks**  
- 7th Semester Final Evaluation — Group 14  
- Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal  
- Guide: Dr. Tapan Chowdhury  

---

## Slide 2: Problem Statement
- Biological PPI networks suffer from false positives, missing edges, and study bias.
- Standard PageRank returns a single static ranking with **no uncertainty or hub-dependence measure**.
- **Question:** *How reliable is PageRank gene prioritization when the network is noisy, and which top genes can be trusted?*

---

## Slide 3: Existing Work & Literature (Verified)
- **Centrality & Scale-Free Networks:** Barabási & Albert (1999); Albert et al. (2000); Jeong et al. (2001) centrality-lethality rule.
- **Network Propagation:** PageRank (Page et al., 1999); GeneRank (Morrison et al., 2005); RWR (Köhler et al., 2008); Cowen et al. (2017).
- **Noise & Essentiality:** Costenbader & Valente (2003); LeaderRank (Lü et al., 2011); PeC (Li et al., 2012); Zeng et al. (2020); STRING v12 (Szklarczyk et al., 2023); DeepCellEss (Li et al., 2023).

---

## Slide 4: Research Gap & Honest Position
- **Gap:** Topology-only methods give no per-gene stability/hub-dependence diagnostics; supervised/multi-omics methods require extra data.
- **Honest Position:** Early 300-node synthetic tests showed perturbation variants recover truth comparably to PageRank, not clearly better.
- **Contribution:** Reproducible, per-gene reliability measurement (superiority tested in 8th Sem).

---

## Slide 5: Method Overview
- Input: Undirected weighted network $G = (V, E, W)$.
- **Baseline:** Weighted PageRank $PR(v)$ with $d = 0.85$.
- **SWI:** $K$ seeded edge perturbations $\rightarrow$ $Stability(v)$ and $Top10Freq(v)$.
- **APT:** Single-hub removal $\rightarrow$ $Vulnerability(v)$.
- **Output:** $RobustScore(v) = PR(v) \times Stability(v) \times (1 - Vulnerability(v))$.

---

## Slide 6: System Architecture
- **Backend:** Python 3.11.9, FastAPI (threadpool `def`), NetworkX, NumPy, SciPy, Pandas, Pydantic.
- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Light-theme Engineering Drawing Board UI, KaTeX, Recharts, `react-force-graph-2d`.
- **Stage Locking:** Controlled by `NEXT_PUBLIC_UNLOCKED_STAGE` (`1` = 7th Final).

---

## Slide 7: Algorithm — Baseline & SWI
- **Baseline:** `nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)`, 12-decimal rounding, ID tie-break.
- **SWI ($k=1..K$):** `rng = default_rng(seed + k)`, select $\max(1, \text{round}(pM))$ edges, remove or reweight $\times \text{Uniform}(0.5, 1.5)$ (50/50).
- $Stability(v) = \text{clip}(1 - \sigma(Rank_k(v)) / N, 0, 1)$.

---

## Slide 8: Algorithm — APT & Robust Score
- Select $h_{count} = \min(N-1, 100, \max(5, \lceil \text{top\_k} \cdot N \rceil))$ hubs.
- Remove **one hub $h$ at a time** (never all at once; no min-max scaling).
- $expected_h(i) = PR(i) / (1 - PR(h))$; $change_h(i) = |PR_h(i) - expected_h(i)| / expected_h(i)$.
- $Vulnerability(i) = \min(1, \text{mean}_{h \neq i} change_h(i))$.

---

## Slide 9: Complexity & Design Decisions
- **Time:** Baseline $O(I(V+E))$, SWI $O(K \cdot I(V+E))$, APT $O(h \cdot I(V+E))$.
- **Large-Graph Cap:** $K$ capped at 30 when $M > 20{,}000$.
- **Hand-Traced Check (`TP53`):** $PR = 0.196$, $Vulnerability = 0.109$ (matches `02` Section 10 within $0.001$).

---

## Slide 10: Stage 1 Prototype & Verification
- **Prototype:** Sample network (7 genes) and synthetic demo network (500 nodes, 1,491 edges) with read-only defaults.
- **Tests:** 22/22 `pytest` tests pass (`3.70s`).
- **Measured Runtime:** `885.7 ms` on 500-node demo; `2,078.6 ms` on 1,000-node BA graph (NFR01 `< 5s / < 10s`).

---

## Slide 11: Project Plan (4 Evaluations)
1. **7th Sem Midterm (Done):** Literature, problem, gap, requirements.
2. **7th Sem Final (Current):** Architecture, algorithms, Stage 1 prototype, 16-page site, 22 tests.
3. **8th Sem Midterm (Stage 2):** Custom CSV upload, sliders, KPI cards, STRING v12.0 + SGD Yeast setup.
4. **8th Sem Final (Stage 3):** 10-seed benchmarks, ablations, 95% CIs, final report.

---

## Slide 12: Next Steps (8th Semester)
- Unlock Stage 2 (`NEXT_PUBLIC_UNLOCKED_STAGE=2`) for custom uploads and parameter tuning.
- Run full 10-seed synthetic + Yeast (`5,791` nodes, `104,188` edges, `1,188` essential ORFs) evaluation.
- Report honest paired-difference 95% CIs vs. PageRank per Section 5.5 claim rules.
