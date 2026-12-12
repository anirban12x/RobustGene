# RobustGene: Design and Content Master Prompt

## 0. Goal

Turn the website into the **single place where faculty can see and understand the whole project**: the problem, research, thinking, models, design, algorithms, prototype and plan. A presenter should be able to explain everything from the website alone.

Read all files in `docs/`, including `docs/midterm/` for terminology and requirement IDs. This prompt runs after `04_Stage_Master_Prompt.md` and adds to it. Its stage locking and honesty rules still apply. For visual design, this prompt overrides any earlier dark-theme instruction.

---

## 1. Design Rules

### 1.1 Direction: Engineering Drawing Board
The site should look like a technical instrument or a well-set lab manual: **boxy, gridded, precise and light**. Every box, line and color must organize or explain something. If removing an element loses no information, remove it.

**Light mode only.** No dark mode, theme switch or operating-system dark styles, including charts, graph canvas, dialogs, tooltips, code blocks and diagrams.

### 1.2 Geometry and Layout
- Corner radius **0** everywhere. Set the Shadcn radius token to 0.
- Borders: 1px `#CBD5E1`. Important panels get a 1px `#0F172A` border. **No shadows.**
- 12-column grid, 8px spacing unit. Adjacent panels share borders (1px gap), like a spec sheet, not floating cards.
- Each panel has a header strip: a monospace code and title on the left (`FIG 03 · SWI PIPELINE`), status or unit on the right.
- Page header: page number, title and one-line objective, then a full-width rule.
- Left sidebar numbered `01` to `16`. The active item is a solid `#0F172A` block with white text.
- Left-aligned text, about 70 characters per line. Dense but uncrowded. Do not center paragraphs.
- A faint 24px grid is allowed **only** behind diagrams and the network canvas.

### 1.3 Typography
| Use | Font | Size |
|---|---|---|
| Headings and body | IBM Plex Sans | body 16px, H2 22px, H1 32px |
| Labels, codes, numbers, gene IDs, tables | IBM Plex Mono | 14px |

Weights 400 and 600 only. Uppercase only for short monospace labels. Tabular figures in all numeric columns. Bundle both fonts locally.

### 1.4 Color With Meaning
Define once as tokens. A color means the same thing on every page.

| Meaning | Color |
|---|---|
| Background / panel header | `#FFFFFF` / `#F1F5F9` |
| Main text / secondary text | `#0F172A` / `#475569` |
| Network and baseline PageRank | Blue `#1D4ED8` |
| SWI and stability | Amber `#B45309` |
| APT and vulnerability | Violet `#6D28D9` |
| Robust Score | Teal `#0F766E` |
| Gene in robust top 10 | Green `#047857` |
| Gene demoted | Red `#BE123C` |
| Gene unchanged or promoted outside top 10 | Grey `#64748B` |

About 90% of each screen is neutral. Apply color as a 4px left bar, a small square marker, a line or a data point, **not** as large filled backgrounds. Always pair it with a text label or shape.

### 1.5 Components
- **Tables:** ruled, compact rows (36px), right-aligned numbers, sticky header.
- **Buttons:** rectangular. Primary is solid `#0F172A`; secondary is outlined. Hover inverts or darkens, with no lift or glow.
- **Callouts:** Objective, Key idea, Research gap, Decision, Limitation: a monospace tag with a 4px left bar.
- **Diagrams:** rectangular nodes, straight or right-angle connectors, consistent arrowheads, labelled edges, figure numbers.
- **Charts:** thin axes, light gridlines, direct labels, stated units.
- **Motion:** 120ms transitions. Animation only to show how an algorithm proceeds, with step, pause and reset.

### 1.6 Banned
- Gradients, glows, blurred blobs, glassmorphism, drop shadows
- Rounded cards and pill buttons
- Purple-to-blue "AI" styling, sparkle icons, emoji
- Giant centered hero with two call-to-action buttons
- Rows of three identical icon-title-text cards
- Decorative icons in colored circles, stock art, generated illustrations
- Fade-in-on-scroll, parallax, bouncing or counting-up numbers
- Marketing words: "revolutionary", "cutting-edge", "seamless", "unlock", "empower"
- Invented statistics, badges or testimonials

### 1.7 Notation
Use these everywhere, rendered with KaTeX: `G=(V,E,W)`, `N`, `M`, `d`, `p`, `K`, `S` (seed), `PR(v)`, `Stability(v)`, `Vulnerability(v)`, `RobustScore(v)`. Color formula terms using the table above, add a Notation page and give symbols hover definitions.

---

## 2. Required Website Content

Use a left sidebar in the order of the story. Add "Previous / Next" buttons on every page.

| # | Page | Must contain |
|---|---|---|
| 1 | Overview | Problem in plain words, objectives, contribution, whole-project flowchart, team and guide |
| 2 | Background | Genes, protein interaction networks, centrality, PageRank, noise, with small visuals |
| 3 | Literature Review | Every verified paper: year, method, data, strength, limitation, link; filters; a timeline |
| 4 | Research Gap | Comparison matrix of existing work against RobustGene, then the gap |
| 5 | Requirements | Functional and non-functional, with status |
| 6 | Thought Process | How the idea developed: options considered, decisions and reasons, problems found and fixes |
| 7 | Models Studied | Each model or method actually examined: how it works, strengths, weaknesses, used or not and why |
| 8 | Methodology | Step-by-step flowchart with a card for each step: input, process, output |
| 9 | Architecture | System, module, data-flow and sequence diagrams; technology choices and reasons |
| 10 | Algorithms | Pseudocode, formulas, complexity, edge cases, step-through animation, one gene traced by hand |
| 11 | Prototype | The stage 1 demo |
| 12 | Evaluation Plan | Datasets, comparison methods, metrics, rules for claiming improvement |
| 13 | Project Plan | Four-evaluation timeline, work done, work planned, risks |
| 14 | Limitations and Future Work | Stated plainly |
| 15 | Notation and Glossary | Symbols and terms |
| 16 | References | All sources |

### 2.1 Thought Process and Models: Truth Only
Build these from the `docs/` files, git history, build log and our midterm material. Include real design problems, for example:
- removing all hubs at once would give every hub a Robust Score of 0, so hubs are removed one at a time;
- min-max scaling would force one gene to a score of 0, so it is not used;
- early synthetic tests found no clear improvement over PageRank, so the project measures reliability.

Attribute a test to the project only if its script and output are in the repository. Rerun it first. Do not invent a study, meeting, experiment or "model we trained". If something is only planned, label it **Planned**.

### 2.2 Diagrams
At minimum: project overview, research journey, methodology pipeline, system architecture, data flow, request sequence, SWI, APT, scoring, and timeline. Draw them as crisp SVG, or Mermaid only if it can fully follow Section 1.5. No overlapping labels. Each has a one-line caption and can be enlarged.

---

## 3. Presentation Mode

- A **Present** button hides the sidebar, enlarges text and steps through the pages with arrow keys. Esc exits.
- A **Guided Tour** covers the story in about 10 minutes.
- Each page ends with "In one sentence", which the presenter can read aloud.
- All content, fonts and libraries are bundled so it works offline.
- A print stylesheet exports the pages to a clean PDF.

---

## 4. Completion Checks

Record PASS or FAIL with evidence in `docs/stage1/DESIGN_CHECKLIST.md`.

- [ ] Screenshot of every page at projector (1366×768), desktop and mobile widths, each inspected by you
- [ ] Light mode everywhere, including with the operating system set to dark mode (the solid dark buttons and active sidebar item are the only dark blocks)
- [ ] Audit every page against Section 1.6 and list each violation found and fixed
- [ ] No leftover rounded corners, shadows or default component styling
- [ ] Text contrast meets WCAG AA
- [ ] No overlapping, clipped or unreadable text; no sideways page scroll
- [ ] Every link, filter, button and diagram works; no console errors
- [ ] Every page in Section 2 has real content; no placeholders
- [ ] Every citation opens and matches
- [ ] Website, report and slides show the same facts and numbers
- [ ] Works offline; keyboard navigation works
- [ ] Locked stages remain unreachable

Build the Overview and Algorithms pages first, screenshot them, and check them against Section 1 before styling the rest.

Then review it as a faculty member seeing the project for the first time: list what is confusing, crowded or unsupported, fix it and check again.

**Do not report completion while any item fails.** Finish by listing what is incomplete and what you need from me.
