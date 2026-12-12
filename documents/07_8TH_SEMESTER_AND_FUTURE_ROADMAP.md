# 07 · 8th Semester & Future Roadmap

## Stage Progression
| Stage | Evaluation | Status | Unlocked Features |
|---|---|---|---|
| **Stage 1** | 7th Sem Final | **Complete** | 16-section documentation site, 7-gene & 500-gene illustrative prototype, read-only defaults, Trace dialog |
| **Stage 2** | 8th Sem Midterm | **Built & Gated** | Custom CSV upload (`FR01`, `FR02`), parameter sliders, KPI cards, real Yeast dataset setup |
| **Stage 3** | 8th Sem Final | **Planned / Scripted** | Full 10-seed evaluation (`backend/evaluation/run_evaluation.py`), ablations, 95% CIs, final report |

---

## Prepared 8th-Semester Real Datasets (`backend/evaluation/data/`)
Already downloaded and inspected (excluded from git via `.gitignore`):
1. **STRING v12.0 Yeast PPI (`4932.protein.links.v12.0.txt.gz`, CC BY 4.0):**
   - Confidence filter `combined_score >= 700` (weight `= score / 1000.0`).
   - Observed size: **5,791 nodes**, **104,188 undirected edges**.
2. **SGD Essential Genes (`phenotype_data.tab`, CC BY 4.0):**
   - Filter: `ORF` with `mutant_type = null` and `observable = inviable`.
   - Observed counts: **1,237 essential ORFs** (out of 6,235 ORFs); **1,188 matched** in STRING `>= 700` (`20.5%` base rate), **49 unmatched**.

---

## Evaluation Protocol (`backend/evaluation/run_evaluation.py`)
1. **Synthetic Scale-Free Benchmark:** 30 BA(`300, 3`) graphs per setting × 3 noise types (`remove`, `add`, `both`) × 3 rates (`10%`, `20%`, `30%`) = 270 runs.
2. **Yeast PPI Benchmark:** 10 seeds (`42..51`, `K=30` via large-graph cap, `p=0.10`, `d=0.85`, `top_k=0.05`).
3. **6 Methods (Ablation):** `Degree`, `PageRank`, `PR x Stability`, `PR x (1 - Vulnerability)`, `Robust Score`, `Mean PageRank`.
4. **Metrics:** Precision@10/50/100, Average Precision, held-out top-10 retention (`02` Section 7.2), AUROC of stability/top-10 frequency predicting true/essential top genes, parameter sensitivity, and runtime scaling (`N = 100..2000`).
5. **Claim Rules (`00_Master_Requirements.md` Section 5.5):**
   - 95% CI of `(Method - PageRank)` strictly `> 0` on real data → *"Improved [metric] on [dataset]"*
   - CI includes `0` → *"Performed comparably; adds per-gene reliability information"*
   - CI `< 0` → *"Did not improve ranking"*; analyze why.

---

## Future Technical Extensions
- **Directed Regulatory Networks (`nx.DiGraph`):** Preserve signaling directionality (kinase → substrate, TF → target).
- **Personalized PageRank (PPR):** Evaluate stability/vulnerability under disease-gene seeded teleportation vectors.
- **Structured Noise Models:** Replace uniform SWI edge noise with degree-correlated or confidence-weighted noise.
