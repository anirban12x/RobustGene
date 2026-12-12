# Stage 1 Design & Content Checklist (`docs/stage1/DESIGN_CHECKLIST.md`)

*(Per `05_Design_Content_Prompt.md` Section 4)*

| Check | Status | Evidence |
|---|---|---|
| Screenshots of all 16 pages at projector (`1366x768`), plus `1440x900` & `390x844`, inspected | **PASS** | Saved in `docs/stage1/BACKUP/` (`01_overview_1366.png` .. `16_references_1366.png`, `11_prototype_demo_1440.png`, `11_prototype_demo_390.png`, `01_overview_390.png`) |
| Light mode everywhere, even with OS dark mode (`color_scheme='dark'`) | **PASS** | Verified `getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)'` on all 16 pages in Playwright with `color_scheme='dark'` |
| Audit against Section 1.6 banned items | **PASS** | `* { border-radius: 0px !important; }` in `globals.css`; no gradients, shadows, glows, blobs, emojis, marketing copy, or invented stats |
| No leftover rounded corners, shadows, or default dark component styling | **PASS** | All Shadcn UI primitives (`button`, `card`, `table`, `dialog`, `input`, `slider`, `toast`), `NetworkGraph`, and `ScatterPlot` restyled to light 0px-radius `#FFFFFF`/`#F1F5F9` |
| Text contrast meets WCAG AA | **PASS** | `#0F172A` and `#475569` on `#FFFFFF` / `#F1F5F9`; white on `#0F172A` |
| No overlapping, clipped, or unreadable text; no sideways page scroll | **PASS** | Verified `scrollWidth <= innerWidth` across all 16 pages at `1366px`; fixed KaTeX clipping on `10_algorithms` |
| Every link, filter, button, and diagram works; 0 console/page errors | **PASS** | Tested Literature filter, Algorithms Step button, Prototype 7-gene & 500-gene runs, Trace dialog, Stage lock modal, and Presentation Mode (`0` console/page errors) |
| All 16 pages in Section 2 have real content; no placeholders | **PASS** | Verified `01` through `16` |
| Every citation opens and matches | **PASS** | 15 papers opened & verified via `search_web` with exact DOI/URL |
| Website, report, and slides show the same facts and numbers | **PASS** | Cross-checked `TP53`, `demo_network.csv`, `pytest`, and STRING/SGD counts |
| Works offline; keyboard navigation works (`ArrowLeft`/`ArrowRight`/`Esc`) | **PASS** | Local `next/font/google` + `katex` + `demo_network.csv`; keyboard navigation verified in `stage1_browser_qa.py` |
| Locked stages remain unreachable | **PASS** | `NEXT_PUBLIC_UNLOCKED_STAGE=1`; Stage 2/3 buttons show lock modal; `/dashboard` redirects to `/prototype` |
