# 04 · API and Data Contracts

**Source of Truth:** `03_API_Contracts.md`  
**Implemented in:** `backend/app/api/{endpoints,schemas}.py` and `frontend/src/app/api/{health,upload,analyze}/route.ts`

---

## Endpoints

### 1. `GET /api/health`
Returns `200 OK`:
```json
{ "status": "ok", "version": "1.0.0" }
```

### 2. `POST /api/upload`
- **Request:** `multipart/form-data`, key `file` (CSV with columns `source, target, weight`).
- **Limits:** `<= 5 MB`, `5 <= total_nodes <= 5,000`, `10 <= total_edges <= 50,000`.
- **Response (`200 OK`):** `status`, `dataset_id` (`uuid4().hex`), `filename`, `stats` (`total_nodes`, `total_edges`, `density`), `graph_data` (`nodes`, `links`).

### 3. `POST /api/analyze`
- **Request (`application/json`):**
  - `dataset_id`: string (required)
  - `damping_factor`: float (`0.1` to `0.99`, default `0.85`)
  - `perturbation_rate`: float (`0.01` to `0.5`, default `0.1`)
  - `num_variants`: int (`10` to `200`, default `50`; capped at `30` if `M > 20,000`)
  - `top_k_fraction`: float (`0.01` to `0.2`, default `0.05`)
  - `seed`: int (`0` to `2147483647`, default `42`)
  - *(Optional stateless fallback `graph_data` used by Next.js serverless routes on Vercel; ignored by FastAPI Pydantic.)*
- **Response (`200 OK`):** `status`, `execution_time_ms`, `seed_used`, `num_variants_used`, `metrics` (`spearman_correlation`, `top_10_overlap_jaccard`, `avg_stability`, `avg_vulnerability`), `genes[]` (sorted by `robust_rank`).

---

## Error Codes
| HTTP Status | Condition | `detail` Type |
|---|---|---|
| `400` | Empty CSV, missing columns, invalid/negative/non-finite weight, `< 5` nodes or `< 10` edges, `> 5,000` nodes or `> 50,000` edges | `string` |
| `404` | Unknown `dataset_id` | `string` |
| `413` | File exceeds `5 MB` | `string` |
| `422` | Parameter missing or out of range | `array` |
| `500` | Analysis error (e.g., PageRank failed to converge) | `string` |
