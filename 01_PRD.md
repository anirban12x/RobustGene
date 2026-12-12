# Product Requirements Document: RobustGene

## 1. Document Control

- **Product:** RobustGene, gene prioritization through perturbation analysis of biological networks
- **Version:** 1.0.0 (7th Semester Final submission)
- **Authors:** Group 14 (Angan Nath, Anirban Bandyopadhyay, Anwesha Bhattacharya, Priyobrata Mondal)
- **Project guide:** Dr. Tapan Chowdhury
- **Stakeholders:** Faculty evaluators, bioinformatics researchers

**Related documents:** `00_Master_Requirements.md` (process, checks, evaluation), `01_Architecture.md`, `02_Algorithms.md`, `03_API_Contracts.md`.
If they conflict: this PRD decides product behavior, `02` decides the math, `03` decides field names and types.

---

## 2. Summary and Vision

**Problem:** Biological interaction networks, such as protein-protein interaction networks, are noisy and incomplete. PageRank ranks genes from the observed topology alone, so missing or spurious interactions, or dependence on a few hubs, can change which genes come out on top.

**Solution:** RobustGene applies **stochastic perturbation (SWI)** and **targeted hub removal (APT)** to an uploaded network and computes a **Robust Score** that penalizes unstable and hub-dependent genes.

**Vision:** A clear, interactive dashboard where researchers upload a network, tune parameters and compare the Robust Ranking with baseline PageRank.

**Claim boundary:** A different ranking is not automatically a better one. The product says the robust ranking is *more resilient* only if the held-out test in `02_Algorithms.md` (Section 7.2) shows it, and claims biological relevance only after comparison with a curated disease-gene list.

---

## 3. Users

- **Primary:** bioinformatics researchers and faculty who need reproducible identification of important genes.
- **Secondary:** CSE evaluators who need to see the mathematical model working in a full-stack application.

---

## 4. Functional Requirements

### 4.1 Upload Page
- **FR01** Drag-and-drop area for `.csv` files with columns `source`, `target`, `weight`.
- **FR02** Immediate, readable feedback for missing columns or invalid data.
- **FR03** "Load Demo Network" button. It loads the bundled `demo_network.csv` (500 synthetic nodes, IDs `GENE001` to `GENE500`) through the normal upload endpoint. The UI labels it **synthetic data**.

### 4.2 Configuration

| Control | Field | Range | Default |
|---|---|---|---|
| Damping factor slider | `damping_factor` | 0.1 to 0.99 | 0.85 |
| Perturbation rate slider | `perturbation_rate` | 1% to 50% | 10% |
| Variants (K) slider | `num_variants` | 10 to 200 | 50 |
| Top-K hub fraction slider | `top_k_fraction` | 1% to 20% | 5% |
| Random seed input | `seed` | 0 to 2147483647 | 42 |

- **FR04** The same file, parameters, seed and library versions give identical results.

### 4.3 Dashboard

**Zone 1: KPI cards**

| Card | Source | Meaning |
|---|---|---|
| Spearman correlation | `spearman_correlation` | Agreement between the two rankings. Lower means more reordering. |
| Top-10 overlap | `top_10_overlap_jaccard` | Jaccard similarity of the two top-10 sets, as a percentage |
| Average stability | `avg_stability` | Mean stability across genes |
| Execution time | `execution_time_ms` | Shown in seconds |

The header also shows total nodes and edges. If `num_variants_used` is below the requested value, say so.

**Zone 2: Network topology (left)**
- **FR05** Force-directed graph. Node size is proportional to `baseline_score`.
- **FR06** Node color, first matching rule wins:
  1. Green: `robust_rank <= 10`
  2. Red: demoted (`robust_rank > baseline_rank`)
  3. Grey: unchanged or promoted outside the top 10
- **FR07** Hover shows gene ID, baseline rank and robust rank. A legend explains the colors.

**Zone 3: Scatter plot (right)**
- **FR08** X = baseline rank, Y = robust rank, both increasing from the origin, one dot per gene.
- **FR09** A diagonal line marks "no change". Dots **above** it were demoted; dots below it were promoted.
- **FR10** Hover shows gene ID, stability and vulnerability.

**Zone 4: Traceability table (bottom)**
- **FR11** All genes, sortable and paginated (25 per page).
- **FR12** Columns: Gene ID, Baseline Score, Baseline Rank, Stability, Vulnerability, Robust Score, Robust Rank, Top-10 Frequency (share of noisy runs in which the gene stayed in the top 10).
- **FR13** A "Trace" button opens a dialog with the calculation, for example `0.045 × 0.98 × (1 − 0.05) ≈ 0.042`. Compute from unrounded values and round only for display.

---

## 5. Non-Functional Requirements

- **NFR01 Performance:** `/api/analyze` handles a 1,000-node, 3,000-edge graph in under 10 seconds, and the demo network in under 5 seconds, on the demo laptop. The UI stays responsive.
- **NFR02 Visual design:** Dark academic theme. Background `#0F172A`, text `#F8FAFC`, emerald `#10B981` for good, rose `#F43F5E` for bad, slate `#94A3B8` for neutral. `Inter` for text and data, a monospaced font for gene IDs. Never rely on color alone: keep legends and labels.
- **NFR03 Responsiveness:** Panels stack vertically on small screens.
- **NFR04 Reliability:** Reject graphs with fewer than 5 nodes or 10 edges with a readable error toast. Nothing crashes on bad input.

---

## 6. Design System and Stack

Next.js 14 (App Router), TypeScript, Tailwind CSS, Shadcn UI (Card, Slider, Input, Table, Button, Dialog, Skeleton, Tabs, Toast), `recharts`, `react-force-graph-2d`, `lucide-react`, `zustand`.

---

## 7. AI Agent Directives

- **No placeholder text.** Write real copy, for example "Upload your biological interaction network to find robust hub genes."
- Use Shadcn components and CSS Grid. No unstyled HTML tables.
- **Loading state is mandatory:** a full-screen overlay listing the stages (Building graph, Baseline, SWI, APT, Scoring). The API is a single request and reports no progress, so show an indeterminate indicator. Do not show a fake percentage or mark stages complete.
- The Trace dialog is required.
- Colors keep the meanings above.

---

## 8. Success Criteria

- The application launches without errors.
- The demo network loads and completes within NFR01.
- A user can trace any gene from baseline score to Robust Score.
- The scatter plot and KPIs show honestly how much the ranking changed.
- The held-out resilience result is reported for the demo and real datasets, whatever it shows.
