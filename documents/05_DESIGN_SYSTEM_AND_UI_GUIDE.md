# 05 · Design System and UI Guide

**Source of Truth:** `05_Design_Content_Prompt.md` & `01_PRD.md`

---

## 1. Visual Direction: Engineering Drawing Board
- **Light mode only** (`color-scheme: light`), enforced even when the OS is in dark mode.
- **Geometry:** `0px` border-radius everywhere (`* { border-radius: 0px !important; }`), `1px` `#CBD5E1` borders (`#0F172A` on important panels), **zero shadows**, **zero gradients/glows/blobs/emojis**.
- **Typography:** `IBM Plex Sans` (weights `400`, `600`) for body/headings and `IBM Plex Mono` (`400`, `600`, tabular figures) for labels, codes, gene IDs, and tables—both bundled locally via `next/font/google`.
- **Faint 24px Grid (`.bg-diagram-grid`):** Used exclusively behind SVG diagrams and the `react-force-graph-2d` network canvas.

---

## 2. Semantic Color Tokens
| Meaning | Hex | Usage |
|---|---|---|
| Background / Panel header | `#FFFFFF` / `#F1F5F9` | Page canvas & header strips |
| Main / Secondary text | `#0F172A` / `#475569` | Body copy, active sidebar block |
| Baseline PageRank (`PR(v)`) | `#1D4ED8` | Formula, table score, callout bar |
| SWI & `Stability(v)` | `#B45309` | Formula, table score, callout bar |
| APT & `Vulnerability(v)` | `#6D28D9` | Formula, table score, callout bar |
| `RobustScore(v)` | `#0F766E` | Formula, scatter dots, trace dialog |
| Robust Top 10 | `#047857` | Network graph node color |
| Demoted (`robust_rank > baseline_rank`) | `#BE123C` | Network graph node color, errors |
| Unchanged / Promoted outside Top 10 | `#64748B` | Network graph node color |

---

## 3. Navigation, Stage Locking & Presentation Features
- **16 Numbered Sections (`01`–`16`):** Ordered story from `01 Overview` through `16 References`, each with a `SECTION XX / 16` header, `IN ONE SENTENCE` footer, and `Previous / Next` buttons.
- **Stage Switcher + Settings Gear:** Top bar shows `7th Final`, `8th Mid`, `8th Final`. Clicking a locked stage opens *"Scheduled for this evaluation"*. The **Settings (gear)** icon opens **Evaluation Stage Settings** to toggle Stages 1, 2, or 3 live (`localStorage` persisted, default Stage 1).
- **Presentation Mode (`Present`):** Hides sidebar, enlarges text, navigates `01`–`16` with `ArrowLeft`/`ArrowRight`, exits on `Esc`.
- **Guided Tour (`Guided Tour`):** Displays a ~10-minute presenter cue banner on each section.
- **Print Stylesheet (`@media print`):** Hides navigation chrome for clean PDF export.
