# RobustGene Scientific Evaluation (`docs/EVALUATION.md`)

## Status
- **Benchmark execution status:** **Skipped / Unverified** (the long-running `backend/evaluation/run_evaluation.py` execution was stopped at the user's request during Gate G4 to proceed directly to Gate G5 release deliverables).
- **Important:** Per `00_Master_Requirements.md` Rule 1, **no synthetic or real evaluation metrics are invented or reported here.** All tables and figures in `results/` remain ungenerated until `run_evaluation.py` is run to completion.

---

## Verified Dataset Provenance (Downloaded & Inspected)

The real-data benchmark uses two official public datasets downloaded and verified in `backend/evaluation/data/`:

| Dataset | Source & Version | URL | Licence | Threshold / Filter | Observed Counts |
|---|---|---|---|---|---|
| **Yeast PPI Network** | STRING v12.0 (*Saccharomyces cerevisiae*, taxon `4932`) | `https://stringdb-downloads.org/download/protein.links.v12.0/4932.protein.links.v12.0.txt.gz` | CC BY 4.0 | `combined_score >= 700` (weight = `score / 1000.0`), self-loops dropped, undirected | **5,791 nodes**, **104,188 edges** |
| **STRING Protein Info** | STRING v12.0 (*S. cerevisiae*) | `https://stringdb-downloads.org/download/protein.info.v12.0/4932.protein.info.v12.0.txt.gz` | CC BY 4.0 | Taxon `4932` | Metadata for `4932.<ORF>` IDs |
| **Yeast Essential Genes** | SGD `phenotype_data.tab` | `https://downloads.yeastgenome.org/curation/literature/phenotype_data.tab` | CC BY 4.0 | Feature type `ORF`, mutant type `null`, observable `inviable` | **1,237 essential ORFs** (out of 6,235 ORFs); **1,188 matched** in STRING ≥ 700 (20.5% base rate), **49 unmatched** |

Download date: `2026-12-12`.

---

## Implemented Evaluation Protocol (`backend/evaluation/run_evaluation.py`)

When executed to completion, `backend/evaluation/run_evaluation.py` evaluates:
1. **Synthetic Scale-Free Benchmark:** 30 Barabási–Albert graphs (`N=300, m=3`) per setting across 3 noise types (`remove`, `add`, `both`) and 3 noise rates (`10%`, `20%`, `30%`), comparing 6 methods (`Degree`, `PageRank`, `PR x Stability`, `PR x (1 - Vulnerability)`, `Robust Score`, `Mean PageRank`) against clean-graph PageRank truth.
2. **Real Yeast PPI Benchmark:** 10 seeds (`42..51`, `K=30` via large-graph cap, `p=0.10`, `d=0.85`, `top_k_fraction=0.05`) on STRING v12.0 (`>= 700`) against SGD `null`/`inviable` essential genes, reporting Precision@10/50/100, Average Precision, held-out retention, and paired differences vs. PageRank with 95% Student's *t* confidence intervals.
3. **Top-Gene Predictiveness:** AUROC of `PageRank`, `Stability`, and `Top-10 Frequency` for predicting true/essential genes among top-ranked candidates.
4. **Parameter Sensitivity & Runtime Scaling:** Sweeps over `perturbation_rate`, `num_variants`, `damping_factor`, and `top_k_fraction` (10 seeds), plus end-to-end runtime scaling from `N=100` to `N=2000`.

### Re-running the Full Evaluation
```powershell
backend/venv/Scripts/python.exe -u backend/evaluation/run_evaluation.py
```
Outputs will be written to `results/` (`*.csv`, `evaluation_metadata.json`, and `fig1`–`fig4.png`).
