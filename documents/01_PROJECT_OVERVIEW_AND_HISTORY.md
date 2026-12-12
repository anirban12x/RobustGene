# 01 · Project Overview and History

## Identity
- **Project Title:** RobustGene — *Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis*
- **Institution:** Department of Computer Science and Engineering, Techno Main Salt Lake, EM 4/1, Salt Lake, Sector V, Kolkata – 700 091
- **Group:** Group 14
  - Angan Nath (`13000123011`)
  - Anirban Bandyopadhyay (`13000123012`)
  - Anwesha Bhattacharya (`13000123020`)
  - Priyobrata Mondal (`13000123062`)
- **Project Guide:** Dr. Tapan Chowdhury

---

## Core Research Question
> *How reliable is PageRank-based gene prioritization when the underlying biological interaction network is noisy or incomplete, and which top-ranked genes can be trusted?*

## Honest Project Position
Early synthetic tests on 300-node scale-free graphs showed that perturbation-adjusted scores recover clean-truth genes about as well as plain PageRank—not clearly better. Therefore, RobustGene **never assumes or claims that Robust Score beats PageRank**. Its core scientific contribution is **reproducible, per-gene reliability measurement**:
- **Stability** (consistency of rank under random edge noise),
- **Top-10 Frequency** (fraction of noisy runs staying in the top 10), and
- **Vulnerability** (dependence on individual top hubs).

---

## Evolution: Midterm (`PRD7_v3.0`) → 7th Sem Final (Stage 1)
1. **7th Sem Midterm (`docs/midterm/PRD7 _v3.0_GR_14.pdf`):** Established literature survey, research gap, requirement matrix, 9-module layered design, and preliminary formula `SWI(v) / (1 + APT(v))` (no implementation or prototype yet).
2. **7th Sem Final (Current Stage 1):**
   - Refined the score to `PR(v) * Stability(v) * (1 - Vulnerability(v))` so baseline importance is preserved.
   - Replaced all-hub removal with **single-hub removal** in APT and removed min-max scaling.
   - Built pure Python algorithms (`backend/app/algorithms/`), FastAPI REST API (`backend/app/api/`), 22 `pytest` tests, a 16-section light-mode Engineering Drawing Board web app (`frontend/`), stage locking (`7th Final`, `8th Mid`, `8th Final`), single-command `npm` runner, and Vercel-ready `/api/*` serverless routes.
