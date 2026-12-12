# API Contracts and Data Flow Specification: RobustGene

## 1. Scope

This document is the single source of truth for endpoints, field names and types. **Do not rename fields or change types.** For product behavior see `01_PRD.md`; for the math, `02_Algorithms.md`.

---

## 2. Global Configuration

- **Base URL:** `http://localhost:8000/api` (frontend reads `NEXT_PUBLIC_API_URL`, with this as the fallback)
- **Requests:** `multipart/form-data` for upload, `application/json` otherwise
- **Responses:** `application/json`

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 3. Endpoints

### 3.1 `GET /api/health`

```json
{ "status": "ok", "version": "1.0.0" }
```

### 3.2 `POST /api/upload`

**Request:** `multipart/form-data`, key `file` (CSV, at most 5 MB, 5,000 nodes and 50,000 edges).

**200:**
```json
{
  "status": "success",
  "dataset_id": "3f9c2a7e5b1d4c0e9a6f8d2b4c1e7a90",
  "filename": "sample.csv",
  "stats": { "total_nodes": 7, "total_edges": 10, "density": 0.476 },
  "graph_data": {
    "nodes": [{ "id": "TP53" }, { "id": "MDM2" }],
    "links": [{ "source": "TP53", "target": "MDM2", "weight": 0.99 }]
  }
}
```
The arrays are shortened here. The real response contains every node and link.

`dataset_id` is a `uuid4().hex`. Graphs are held in memory, so run a single worker. A server restart clears them.

### 3.3 `POST /api/analyze`

**Request:**
```json
{
  "dataset_id": "3f9c2a7e5b1d4c0e9a6f8d2b4c1e7a90",
  "damping_factor": 0.85,
  "perturbation_rate": 0.1,
  "num_variants": 50,
  "top_k_fraction": 0.05,
  "seed": 42
}
```

**200** (`genes` shortened; values illustrative):
```json
{
  "status": "success",
  "execution_time_ms": 180,
  "seed_used": 42,
  "num_variants_used": 50,
  "metrics": {
    "spearman_correlation": 0.96,
    "top_10_overlap_jaccard": 1.0,
    "avg_stability": 0.85,
    "avg_vulnerability": 0.09
  },
  "genes": [
    {
      "id": "TP53",
      "baseline_score": 0.1912,
      "baseline_rank": 1,
      "stability_score": 0.9661,
      "vulnerability_score": 0.109,
      "robust_score": 0.1646,
      "top10_frequency": 1.0,
      "robust_rank": 1
    }
  ]
}
```
`genes` contains every gene, sorted by `robust_rank`.

### 3.4 Errors

| Status | When | `detail` |
|---|---|---|
| `400` | Malformed CSV, or graph below the minimum size or above node/edge limits | string |
| `404` | Unknown `dataset_id` (ask the user to upload again) | string |
| `413` | File over 5 MB | string |
| `422` | Missing or out-of-range parameter | **array** (FastAPI default) |
| `500` | Analysis failed, e.g. PageRank did not converge | string |

```json
{ "detail": "Invalid CSV: missing required column(s): weight." }
```

---

## 4. Pydantic Schemas (`backend/app/api/schemas.py`)

```python
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    version: str


class GraphStats(BaseModel):
    total_nodes: int
    total_edges: int
    density: float


class GraphNode(BaseModel):
    id: str


class GraphLink(BaseModel):
    source: str
    target: str
    weight: float


class GraphData(BaseModel):
    nodes: list[GraphNode]
    links: list[GraphLink]


class UploadResponse(BaseModel):
    status: str
    dataset_id: str
    filename: str
    stats: GraphStats
    graph_data: GraphData


class AnalysisRequest(BaseModel):
    dataset_id: str
    damping_factor: float = Field(default=0.85, ge=0.1, le=0.99)
    perturbation_rate: float = Field(default=0.1, ge=0.01, le=0.5)
    num_variants: int = Field(default=50, ge=10, le=200)
    top_k_fraction: float = Field(default=0.05, ge=0.01, le=0.2)
    seed: int = Field(default=42, ge=0, le=2**31 - 1)


class GeneResult(BaseModel):
    id: str
    baseline_score: float
    baseline_rank: int
    stability_score: float
    vulnerability_score: float
    robust_score: float
    robust_rank: int
    top10_frequency: float


class MetricsSummary(BaseModel):
    spearman_correlation: float
    top_10_overlap_jaccard: float
    avg_stability: float
    avg_vulnerability: float


class AnalysisResponse(BaseModel):
    status: str
    execution_time_ms: int
    seed_used: int
    num_variants_used: int
    metrics: MetricsSummary
    genes: list[GeneResult]
```

---

## 5. TypeScript Interfaces (`frontend/src/lib/types.ts`)

```typescript
export interface HealthResponse {
  status: string;
  version: string;
}

export interface GraphStats {
  total_nodes: number;
  total_edges: number;
  density: number;
}

export interface GraphNode {
  id: string;
}

export interface GraphLink {
  source: string;
  target: string;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface UploadResponse {
  status: string;
  dataset_id: string;
  filename: string;
  stats: GraphStats;
  graph_data: GraphData;
}

export interface AnalysisRequest {
  dataset_id: string;
  damping_factor: number;
  perturbation_rate: number;
  num_variants: number;
  top_k_fraction: number;
  seed: number;
}

export interface GeneResult {
  id: string;
  baseline_score: number;
  baseline_rank: number;
  stability_score: number;
  vulnerability_score: number;
  robust_score: number;
  robust_rank: number;
  top10_frequency: number;
}

export interface MetricsSummary {
  spearman_correlation: number;
  top_10_overlap_jaccard: number;
  avg_stability: number;
  avg_vulnerability: number;
}

export interface AnalysisResponse {
  status: string;
  execution_time_ms: number;
  seed_used: number;
  num_variants_used: number;
  metrics: MetricsSummary;
  genes: GeneResult[];
}
```

---

## 6. API Client (`frontend/src/lib/api.ts`)

Do not set a default `Content-Type`. Axios sets the right one for both JSON and `FormData`; a JSON default would turn the upload into JSON.

```typescript
import axios from "axios";
import type { AnalysisRequest, AnalysisResponse, UploadResponse } from "./types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api",
  timeout: 120_000,
});

function errorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Unexpected error.";
  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail.map((d) => `${d.loc?.at(-1)}: ${d.msg}`).join("; ");
  }
  return error.response ? "Request failed." : "Cannot reach the backend.";
}

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) error.message = errorMessage(error);
    return Promise.reject(error);
  },
);

export const uploadDataset = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post<UploadResponse>("/upload", formData);
  return response.data;
};

export const runAnalysis = async (
  params: AnalysisRequest,
): Promise<AnalysisResponse> => {
  const response = await api.post<AnalysisResponse>("/analyze", params);
  return response.data;
};
```

---

## 7. Frontend Flow and State

1. Upload calls `uploadDataset(file)`.
2. Store `dataset_id`, `stats` and `graph_data` in Zustand, and clear any old results.
3. Sliders update `parameters`, typed as `Omit<AnalysisRequest, "dataset_id">`.
4. "Run" calls `runAnalysis({ ...parameters, dataset_id })`.
5. While pending, show a spinner and disable controls.
6. On success, store the response and open `/dashboard`.
7. On failure, show `error.message` in a toast. On `404`, clear the dataset and return to upload.

---

## 8. Agent Directives

- Use field names exactly as written (`baseline_rank`, never `baseRank`).
- Keep the Pydantic and TypeScript definitions in sync.
- Use `axios`, and catch errors from every API call.
- Set `response_model` on every FastAPI route.
