# System Architecture Specification: RobustGene

## 1. Project Overview

- **Project:** RobustGene (Group 14)
- **Related:** `01_PRD.md` (product behavior), `02_Algorithms.md` (math), `03_API_Contracts.md` (names and types)
- **Objective:** A full-stack research web platform demonstrating *Reliable Gene Prioritization in Noisy Biological Networks using Perturbation Analysis*.
- **Core flow:** Upload a biological network, run baseline PageRank, apply stochastic and targeted perturbations, and view the resulting Robust Score in dashboards and network graphs.

---

## 2. Technology Stack (Strict)

### 2.1 Backend
- **Language:** Python 3.10+
- **Framework:** FastAPI, served by Uvicorn (`--reload` in development)
- **Libraries:** `pandas`, `numpy`, `networkx`, `scipy`
- **Validation:** Pydantic (strict API contracts)
- **Uploads:** `python-multipart`
- **Logging:** Python `logging`; every run logs its random seed

### 2.2 Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Components:** Shadcn UI
- **Data fetching:** `axios` + `@tanstack/react-query`
- **State:** `zustand`
- **Charts:** `recharts`
- **Network graph:** `react-force-graph-2d`
- **Icons:** `lucide-react`
- **Fonts:** Inter, plus a monospaced font for gene IDs

### 2.3 Communication
- REST API with JSON responses (CSV upload uses multipart)
- CORS must allow `http://localhost:3000`

---

## 3. Directory Structure

### 3.1 Backend
```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # Entry point, CORS, router registration
│   ├── api/
│   │   ├── __init__.py
│   │   ├── endpoints.py        # /api/upload, /api/analyze, /api/health
│   │   └── schemas.py          # Pydantic models
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Constants, defaults, limits
│   │   └── dataset_store.py    # In-memory dataset_id -> graph
│   ├── algorithms/
│   │   ├── __init__.py
│   │   ├── graph_builder.py
│   │   ├── pagerank_engine.py
│   │   ├── perturbation.py
│   │   ├── scoring.py
│   │   └── metrics.py
│   └── utils/
│       ├── __init__.py
│       └── helpers.py          # Seeding, math utilities
├── requirements.txt            # fastapi uvicorn pandas numpy networkx scipy python-multipart
├── Dockerfile                  # Optional
├── scripts/make_demo.py        # Writes the synthetic demo network
└── test_algo.py                # Tests algorithms without the API
```

### 3.2 Frontend
```text
frontend/
├── public/demo_network.csv
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (sidebar, topbar)
│   │   ├── page.tsx            # Upload and configuration
│   │   ├── dashboard/page.tsx  # Results dashboard
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                 # Shadcn components
│   │   ├── upload/FileDropzone.tsx
│   │   ├── upload/LoadingOverlay.tsx
│   │   ├── charts/ScatterPlot.tsx
│   │   ├── charts/MetricCards.tsx
│   │   ├── graph/NetworkGraph.tsx
│   │   ├── tables/GeneDataTable.tsx
│   │   └── tables/TraceDialog.tsx
│   ├── lib/
│   │   ├── api.ts              # Axios instance and API calls
│   │   ├── store.ts            # Zustand store
│   │   └── types.ts            # Mirrors the Pydantic models
│   └── hooks/useAnalysis.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 4. Backend Specification

### 4.1 Data Models (`schemas.py`)
Use the models in `03_API_Contracts.md` exactly.

### 4.2 Algorithms

**`graph_builder.py`**
- Load CSV with pandas. Required columns: `source`, `target`, `weight`.
- Drop rows with a missing gene ID. A missing weight defaults to 1.0; reject non-numeric, non-finite or non-positive weights.
- Read gene IDs as strings and strip whitespace.
- Drop self-loops. Merge duplicate undirected edges by taking the maximum weight.
- Build an `nx.Graph` with at least 5 nodes and 10 edges.

**`pagerank_engine.py`**
- `nx.pagerank(G, alpha=damping_factor, weight="weight")`
- Ranks start at 1 (highest score). Break ties by gene ID so results are deterministic.

**`perturbation.py`**
- Use `numpy.random.default_rng(seed + k)` for variant `k`; no global random state.
- **SWI (stochastic):** for each of `num_variants`, copy the graph, select `max(1, round(perturbation_rate * num_edges))` random edges, then remove or reweight each with equal probability (factor 0.5 to 1.5), keep all nodes, recompute PageRank and store every node's rank.
- **APT (targeted):** take the hub genes by baseline PageRank (`min(N - 1, 100, max(5, ceil(top_k_fraction * N)))`). Remove **one** of them (`h`) at a time and recompute PageRank. This gives every gene, including the hubs, a measurable response.

**`scoring.py`**
- `stability = 1 - std(ranks_across_variants) / total_nodes`, clipped to [0, 1]
- For each attack on hub `h` and each gene `i != h`:
  `expected = PR0(i) / (1 - PR0(h))`
  `change = |PR_h(i) - expected| / expected`
- `vulnerability(i) = min(1, mean(change over all h != i))`. If there are no such `h`, use 0.
- `robust_score = baseline_score * stability * (1 - vulnerability)`

**`metrics.py`**
- Spearman correlation between baseline and robust ranks (`scipy.stats.spearmanr`)
- Jaccard similarity of the top-10 baseline and top-10 robust genes (top-n if fewer than 10 nodes)
- Average stability and average vulnerability
- Response keys: `spearman_correlation`, `top_10_overlap_jaccard`, `avg_stability`, `avg_vulnerability`

See `02_Algorithms.md` for the full math; it takes precedence on algorithm details.

### 4.3 API
Endpoints, payloads, errors and limits are defined in `03_API_Contracts.md`, which takes precedence on field names and types. Limits live in `config.py`.

---

## 5. Frontend Specification

### 5.1 State (`store.ts`)
`file`, `datasetId`, `stats`, `graphData`, `analysisResults`, `isLoading`, `parameters`

### 5.2 Pages
- **`/`:** upload, demo network button and parameter controls. "Run Analysis" shows the loading overlay, then opens `/dashboard`. On error, stay and show the message.
- **`/dashboard`:** KPI cards, network graph, scatter plot and gene table. With no results in the store, redirect to `/`.

Layout, controls, colors and theme are defined in `01_PRD.md` (Sections 4 and 5).

### 5.3 Demo Network
`make_demo.py` uses `nx.barabasi_albert_graph(500, 3, seed=42)`, assigns weights from `Uniform(0.4, 1.0)` with `default_rng(42)`, names nodes `GENE001` to `GENE500`, and writes `frontend/public/demo_network.csv`. It is synthetic data.

---

## 6. Data Flow

1. User uploads a CSV to `POST /api/upload`.
2. Backend validates it, builds the graph, stores it under a `dataset_id` and returns `UploadResponse`.
3. User sets parameters (held in Zustand).
4. Frontend sends `POST /api/analyze` with `dataset_id` and parameters.
5. Backend runs baseline, SWI, APT, scoring and metrics.
6. Backend returns `AnalysisResponse`.
7. Frontend renders the graph, charts and table.

---

## 7. AI Agent Directives

- Keep algorithms isolated in `algorithms/`; no monolithic files.
- Never hardcode biological data; always parse the CSV.
- Declare CPU-heavy endpoints with plain `def`, so FastAPI runs them in a threadpool. An `async def` doing PageRank would block the event loop.
- Add `"use client"` to components that use hooks or browser APIs.
- Load `react-force-graph-2d` with `next/dynamic` and `ssr: false`.
- Pass copies of graph data to the graph component, since it mutates its input.
- All layouts must be responsive.

### Build Order and Acceptance Checks
1. **Backend algorithms:** `test_algo.py` passes on a small sample graph; all scores are finite; the same seed gives identical results.
2. **API:** valid upload and analyze succeed; malformed CSV returns `400`.
3. **Frontend:** starts only after steps 1 and 2 pass; `npm run build` completes without type errors.

---

## 8. Setup and Run

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Sample CSV
```csv
source,target,weight
TP53,MDM2,0.99
TP53,EP300,0.95
BRCA1,TP53,0.90
EGFR,GRB2,0.97
GRB2,SOS1,0.96
EP300,BRCA1,0.80
MDM2,EP300,0.85
EGFR,TP53,0.60
SOS1,EGFR,0.70
BRCA1,MDM2,0.40
```
The weights are illustrative test values, not biological measurements.
