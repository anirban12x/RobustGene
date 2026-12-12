# Stage 1 Completion Checklist (`docs/stage1/CHECKLIST.md`)

*(Per `04_Stage_Master_Prompt.md` Section 7 — 7th Semester Final)*

| Item | Status | Evidence |
|---|---|---|
| Algorithm results match `02_Algorithms.md` Section 10 within `0.001` | **PASS** | `backend/test_algo.py::test_sample_csv_matches_reference_section_10` (11/11 algo tests pass) |
| Same seed gives identical results; different seed changes SWI | **PASS** | `backend/test_algo.py::test_determinism_and_seed_sensitivity` |
| Backend tests (`pytest`), typecheck, and production build pass | **PASS** | `pytest`: `22 passed in 3.70s`; `tsc --noEmit`: 0 errors; `next build`: 20/20 routes static/built |
| Setting `NEXT_PUBLIC_UNLOCKED_STAGE` to `2` or `3` does not crash | **PASS** | `npm run build` verified cleanly for `NEXT_PUBLIC_UNLOCKED_STAGE=2`, `3`, and `1` |
| Real browser test of every page & button at projector/desktop/mobile, 0 console errors | **PASS** | `backend/scripts/stage1_browser_qa.py`: `{"status": "PASS", "pages_checked": 16, "console_errors": 0, "page_errors": 0}` |
| Locked features cannot be reached by URL (`/dashboard` in Stage 1) | **PASS** | Verified in `stage1_browser_qa.py`: `/dashboard` redirects to `/prototype`; Stage 2 upload/sliders/KPIs absent |
| Stage 1 Prototype: 7-gene sample & 500-gene demo, read-only defaults, Graph, Scatter, Table + Trace | **PASS** | Verified in `stage1_browser_qa.py` + `docs/stage1/BACKUP/11_prototype_demo_1366.png` & `11_trace_dialog_1366.png` |
| Numbers agree across website, table, trace dialog, report, and slides | **PASS** | `TP53` (`0.196`, `0.109`), `GENE007` (`0.0188`, `0.9990`, `0.0070`, `0.0186`), `885.7 ms` / `952 ms` verified |
| Stage 1 Documents (`REPORT.md`, `REPORT.docx`, `PRESENTATION.pptx`, `SLIDES.md`, `DEMO_SCRIPT.md`, `VIVA_GUIDE.md`) | **PASS** | Generated and saved in `docs/stage1/` and `docs/SLIDES.md` |
| 12+ opened and verified citations | **PASS** | 15 peer-reviewed papers verified via `search_web` with exact DOI/URL |
| Fresh clone runs from `README.md`; demo works offline after install | **PARTIAL** | Commands verified in workspace (`venv` + `requirements.lock` + `npm run build` + `npm run start`); separate fresh-clone directory not created |
| Screen recording in `docs/stage1/BACKUP/` | **ABSENT** | PNG screenshots captured for all 16 pages + mobile + trace dialog; video recording not captured |

---

## Strict External Examiner Second Pass
1. **Caught & Fixed during QA:**
   - **CORS mismatch on `127.0.0.1:3000`:** `backend/app/main.py` only allowed `http://localhost:3000`, blocking requests from `http://127.0.0.1:3000`. Added `http://127.0.0.1:3000` and verified live `/api/upload` + `/api/analyze` in Playwright.
   - **React Hydration Error `#418` on `13_project_plan`:** Missing `<TableRow>` wrapper around `<TableCell>` in the 3rd row of `project-plan/page.tsx`. Fixed, rebuilt, and re-verified `page_errors: 0`.
   - **KaTeX formula clipping on `10_algorithms`:** 4th formula (`RobustScore`) clipped slightly in 2-column grid at `1366px`. Switched formula grid to 1-column; re-verified in `10_algorithms_1366.png`.
2. **Remaining Items Requiring User Input (Section 4.5):**
   - Individual team member roles, exact college submission dates, college `.docx` report template (if any), and `docs/midterm/` files.
