# 06 · Testing and Verification

## 1. Automated Backend & TypeScript Suite (`npm test`)
Runs both Python `pytest` and frontend `tsc --noEmit` from the repository root:
- **`backend/test_algo.py` (11 tests):**
  - Exact match to `02_Algorithms.md` Section 10 (`TP53 = 0.196`, `Vuln = 0.109` within `0.001`).
  - Seed determinism (`S=42` identical twice; `S=99` differs).
  - Bounds `[0, 1]` and finiteness for all scores.
  - Base graph immutability after SWI and APT.
  - Hand-checked star graph, symmetric 10-node cycle (alphabetical tie-break), duplicate edges (`max` weight), self-loops, isolated nodes under `p=0.5`, held-out retention, `M > 20,000` cap (`K=30`), and invalid CSV rejection (`NaN`, `inf`, negative, missing columns, empty).
- **`backend/test_api.py` (11 tests):**
  - `GET /api/health`, `POST /api/upload`, `POST /api/analyze` schema/field verification.
  - Error codes: `400` (5 bad CSV cases), `413` (> 5 MB), `404` (unknown `dataset_id`), `422` (array `detail` on out-of-range params), `500` (mocked convergence failure).
- **Observed Result:** `22 passed` (`4.53s`–`44.83s` depending on load), `tsc --noEmit` (`0` errors).

---

## 2. Production Build (`npm run build`)
Verified across `NEXT_PUBLIC_UNLOCKED_STAGE = 1`, `2`, and `3`:
- All 23 App Router routes (including `/api/health`, `/api/upload`, `/api/analyze`) build with zero errors.

---

## 3. Real Browser QA (`backend/scripts/stage1_browser_qa.py`)
Verified in headless Chromium via Playwright with `color_scheme="dark"` (confirming strict light mode):
- All 16 pages (`01`–`16`) visited at `1366×768` (projector), plus `1440×900` (desktop) and `390×844` (mobile).
- **0 console errors**, **0 page errors**, **0 horizontal overflow**.
- Tested Stage 1 lock modal (`8th Mid`), `/dashboard` → `/prototype` redirect, Literature search filter, Algorithms `Step` button, live 7-gene and 500-gene Prototype runs, Trace dialog on `GENE007`, and Presentation Mode keyboard navigation (`ArrowRight`, `Esc`).
- Tested Vercel-mode `/api/*` routes directly (no Python server running) and Settings gear toggle Stage 1 → Stage 2 custom CSV upload → Stage 1 (`VERCEL_MODE_AND_SETTINGS_TOGGLE_PASS`).

---

## 4. Measured Performance (NFR01)
- **Demo Network (`500` nodes, `1,491` edges):** `885.7 ms` backend (`952 ms` end-to-end UI run) — limit `< 5,000 ms`.
- **Scale-Free Network (`1,000` nodes, `2,991` edges):** `2,078.6 ms` — limit `< 10,000 ms`.
