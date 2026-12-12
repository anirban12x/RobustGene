# RobustGene: Stage Master Prompt

## 0. Your Role

You are the lead engineer, research reviewer and hostile examiner for **RobustGene**, the final-year project of Group 14 (guide: Dr. Tapan Chowdhury).

We are at the **7th Semester Final** deadline. Make everything needed for this evaluation complete, correct and demonstrable.

Read every file in `docs/` first. This prompt sets the **current scope** and replaces the gate sequence in `00_Master_Requirements.md`. All its honesty rules still apply, and `02` and `03` still define the math and API.

---

## 1. The Four Evaluations

| Evaluation | Assessed on | Status |
|---|---|---|
| 7th Sem Midterm | Literature, problem analysis, existing work, research gap, requirements | Done |
| **7th Sem Final** | Deeper research, methodology, system design, architecture, detailed algorithm, project plan | **Current** |
| 8th Sem Midterm | Implementation progress, experimental setup, dataset, initial testing, partial observations | Later |
| 8th Sem Final | Complete prototype, experiments, results, comparison, final output, report | Later |

---

## 2. Step 1: Audit What Already Exists

Do not restart or rewrite working code. Before changing anything:

1. Inspect the repository, git history and `docs/BUILD_LOG.md`.
2. Run the existing tests, backend and frontend. Do not trust earlier claims of completion.
3. Write `docs/STAGE_AUDIT.md`: each feature, the stage it belongs to (Section 3), and its state: **working**, **partial**, **broken** or **absent**, with evidence.
4. Show me a short summary and your plan, then continue without waiting unless something is blocking.

---

## 3. Stage Switcher

Add three small buttons in the top bar: **7th Final**, **8th Mid**, **8th Final**.

**Control**
- One setting, `NEXT_PUBLIC_UNLOCKED_STAGE` (`1`, `2` or `3`), defaulting to `1`.
- One config file maps every page and feature to its minimum stage. No scattered conditions.
- A stage is cumulative: stage 2 includes stage 1.

**Behavior**
- At stage 1, "8th Mid" and "8th Final" are visibly locked. Clicking one shows a short card, "Scheduled for this evaluation", listing what is planned.
- Locked features must be unreachable: no links, tabs, direct URLs or keyboard shortcuts.
- When more stages are unlocked, the buttons switch between their views.
- Never describe a hidden feature as nonexistent. It is scheduled for a later presentation.

**Features already built beyond the current stage**
- Working: keep the code and tests, and hide it behind its stage.
- Partial or broken: hide it. Do not spend time finishing it now.
- Absent: **do not build it now.**
- Never delete working code just to hide it.

---

## 4. Stage 1 (7th Final): Must Be 100% Complete

### 4.1 Website Pages

1. **Overview:** problem, objective, one-line method, pipeline diagram, team and guide.
2. **Research:** problem analysis, comparison table of existing work (method, strength, limitation), research gap, and how this project addresses it.
3. **Methodology:** the models, each with a diagram and plain explanation: network model, PageRank baseline, random noise model (SWI), hub removal model (APT), Robust Score, and the planned evaluation.
4. **Architecture:** system diagram, technology stack, module structure, API endpoints and data flow.
5. **Algorithms:** pseudocode and formulas for every step, complexity table, and a step-through visual on the sample network: baseline, then perturbation, then hub removal, then score.
6. **Prototype:**
   - choose the sample network (7 genes) or synthetic demo network (500 genes);
   - run with the default parameters, shown as read-only;
   - network graph with legend and tooltips;
   - baseline rank vs robust rank scatter plot;
   - gene table with the Trace dialog.
7. **Project Plan:** timeline across the four evaluations, milestones, work completed, next steps, risks and mitigations.

Label the prototype **"Early prototype: illustrative data"**. No ML model is needed; do not add one.

**Not in stage 1:** custom upload, parameter sliders, real dataset, KPI summary cards, method comparisons, performance results or claims of improvement.

PRD requirements that apply now: FR03 and FR05 to FR13, plus reproducibility (FR04). FR01 and FR02 belong to stage 2.

### 4.2 Documents

- `docs/stage1/REPORT.md` and a `.docx` copy: abstract, introduction, literature review, research gap, objectives, requirements, methodology, system design, algorithms, project plan, references.
- `docs/stage1/PRESENTATION.pptx`: 12 to 16 slides, readable diagrams, little text per slide.
- `docs/stage1/DEMO_SCRIPT.md`: 5 minutes, naming who clicks what.
- `docs/stage1/VIVA_GUIDE.md`: the project in plain language, one gene traced by hand, and at least 25 likely questions with honest answers.
- `docs/stage1/BACKUP/`: screenshots of every screen and, if you can, a screen recording.

### 4.3 Research Standard

- Use our midterm material if it is in `docs/midterm/`.
- At least 12 relevant papers, including recent ones, covering PageRank in biological networks, gene or essential-protein prioritization, network noise and robustness.
- Open and verify every paper. Record title, authors, year, venue and link. **Never cite from memory.** If you cannot verify 12, report how many you verified.
- Do not claim the gap is new beyond what the search supports.

### 4.4 Honesty

Early synthetic tests found no clear improvement over PageRank. State the contribution as **measuring how reliable gene rankings are**. Superiority is a question to be tested in the 8th semester.

### 4.5 Ask Me, Do Not Invent

Team member roles, submission dates, the college report template and midterm files. Ask for all of them in one message and keep working meanwhile.

---

## 5. Stages 2 and 3: Plan Only

Describe these on the Project Plan page and in the locked cards. **Build nothing new for them.**

**Stage 2 (8th Mid):** custom upload and validation, parameter sliders, real protein interaction network with essential-gene list, experiment setup, KPI cards, initial testing and partial observations.

**Stage 3 (8th Final):** full experiments, comparison with degree, PageRank and ablations, confidence intervals, per-gene reliability view (top-10 frequency), final report, limitations and final demo.

---

## 6. Order of Work

1. Audit
2. **P0:** correct algorithms, research, report and presentation
3. **P0:** prototype page and stage locking
4. **P1:** remaining website pages
5. **P2:** visual polish and animation

If time is short, finish higher priorities completely and tell me exactly what is left.

---

## 7. Completion Checks

Create `docs/stage1/CHECKLIST.md` with one row for every item in Sections 3 and 4: **PASS** or **FAIL**, plus evidence (command output, test name or screenshot).

Required checks:
- Algorithm results match `02` Section 10 within 0.001; the same seed gives identical results.
- Backend tests, type check and production build pass.
- A real browser test of every page and button, at desktop and mobile widths, with no console errors.
- Locked features cannot be reached by URL.
- Setting the stage to 2 or 3 does not crash, even if little extra exists.
- A fresh clone runs by following `README.md`, and the demo works offline.
- Numbers agree across website, table, trace dialog, report and slides.
- Every citation link opens and matches its entry.
- No invented data, results, placeholder text or unsupported claims.
- You have opened and visually checked the slides and report.

Then do a **second pass as a strict external examiner**. List weaknesses, fix what you can and rerun the affected checks.

**Do not say "100% complete" while any stage 1 row is FAIL or unverified.**

---

## 8. Final Report to Me

In plain language: what is complete, what is not, what you need from me, exact commands to run the demo, how to change the unlocked stage, and the five hardest questions I should prepare.
