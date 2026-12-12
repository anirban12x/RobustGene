# RobustGene: Master Build and Quality Requirements

**Read this first. It governs how the project is built and checked.**

| File | Decides |
|---|---|
| `00_Master_Requirements.md` | Process, quality gates, evaluation, deliverables |
| `01_PRD.md` | Product behavior and UI |
| `01_Architecture.md` | Stack and structure |
| `02_Algorithms.md` | Math |
| `03_API_Contracts.md` | Field names and types |

If two files conflict, stop, name the conflict and propose a fix. Do not choose silently.

---

## 1. Project Position

**Question:** How reliable is PageRank-based gene prioritization when the network is noisy, and which top genes can be trusted?

**Contribution:** a reproducible framework and tool that measures, for each gene, rank stability, hub dependence and how often it stays in the top 10, combined in a Robust Score.

**Warning from early tests.** On synthetic networks (300 nodes) with known true top genes and simulated missing or false edges:
- Score variants built on perturbation recovered the true genes about as well as plain PageRank, not clearly better.
- The PageRank score predicted which top genes were correct at least as well as the stability measures did.

So **do not assume the Robust Score beats PageRank.** The project must be strong whatever the result: its value is a rigorous, honest measurement of reliability.

---

## 2. Non-Negotiable Rules

1. **Never invent** data, results, citations, gene annotations or screenshots.
2. **Never hardcode** outputs or special-case the sample file.
3. **Never weaken** a test, tolerance or dataset to make something pass. Report the failure.
4. **Never tune** a formula or parameter on the data used to report final results.
5. **Never write "better", "outperforms" or "accurate"** unless Section 5.5 allows it.
6. Every number in the report, slides and UI must come from a script in the repository.
7. Synthetic data is always labelled synthetic.
8. "Done" means the command was run and its real output shown.

---

## 3. Quality Gates

Pass each gate before starting the next. Record the commands and output in `docs/BUILD_LOG.md`.

### G0: Understand
- [ ] Summarize the project in 10 lines and list conflicts or gaps in the specs.

### G1: Algorithms
- [ ] Sample CSV matches `02_Algorithms.md` Section 10 within 0.001.
- [ ] Same seed gives identical output twice. A different seed changes SWI results.
- [ ] No NaN or infinite values; stability, vulnerability and top-10 frequency are in [0, 1].
- [ ] Base graph is unchanged after SWI and APT.
- [ ] Hand-checked tests: a star graph, a symmetric cycle (ties broken by ID), duplicate edges, self-loops, isolated nodes after perturbation.
- [ ] All tests run with `pytest`.

### G2: API
- [ ] Every endpoint, field and error code in `03` has a test.
- [ ] Tested bad inputs: empty file, wrong columns, negative weight, text weight, too few edges, oversized file, unknown `dataset_id`.

### G3: Frontend
- [ ] `npm run build` and type check pass with no errors.
- [ ] Every requirement FR01 to FR13 and NFR01 to NFR04 is listed with pass or fail and evidence.
- [ ] Browser test of upload, run, dashboard, trace and error cases, with screenshots at desktop and mobile widths.
- [ ] No console errors.
- [ ] Five genes checked: table, trace dialog, tooltips and API response agree.

### G4: Scientific Evaluation
- [ ] Section 5 completed.

### G5: Release
- [ ] Fresh clone runs by following `README.md` only.
- [ ] Demo works offline after installation.
- [ ] Measured run times meet NFR01.
- [ ] A final review pass tries to break the app and the claims, and lists what it found.

---

## 4. Code Quality

- Typed, documented, small modules; algorithms independent of FastAPI.
- Pinned dependency versions and a committed lock file.
- One command each for tests, evaluation, backend and frontend.
- Git commit after each gate.

---

## 5. Scientific Evaluation (decides the marks more than the UI)

All of it runs from `backend/evaluation/` and writes tables and figures to `results/`.

### 5.1 Data
1. **Synthetic, known truth:** scale-free graphs. Truth is the PageRank top set of the clean graph. Methods see only a noisy copy with 10%, 20% and 30% edges removed, added or both. At least 30 random graphs per setting.
2. **Real:** a public protein interaction network (yeast preferred, for example from STRING) with an independent list of essential genes. Download from official sources. Record URL, version, date, licence, confidence threshold, ID mapping and unmatched IDs. If no trustworthy source is reachable, **stop and ask**.

### 5.2 Methods Compared
Degree; PageRank; `PR × Stability`; `PR × (1 − Vulnerability)`; full Robust Score; mean PageRank over perturbed graphs. This is also the ablation study.

### 5.3 Metrics
- Precision@k for k = 10, 50, 100, against truth or essential genes
- Average precision
- Top-k retention on unseen perturbations (`02` Section 7.2)
- How well top-10 frequency and stability predict which top genes are correct, compared with PageRank score alone

### 5.4 Rigour
- At least 10 seeds. Report mean and 95% confidence interval.
- Compare each method with PageRank using paired differences.
- Sensitivity to perturbation rate, K, damping and hub fraction.
- Run time against network size.

### 5.5 Claim Rules
| Result against PageRank | Allowed wording |
|---|---|
| 95% interval of the difference is above zero on real data | "Improved [metric] on [dataset]" |
| Interval includes zero | "Performed comparably; adds per-gene reliability information" |
| Interval is below zero | "Did not improve ranking"; analyze why |

### 5.6 If the Robust Score Does Not Win
Keep it and report the result. A new formula may be proposed only if it is justified in writing, selected on a development dataset, tested once on a separate dataset, and approved by the user before `02` changes.

### 5.7 Limitations to State
Well-studied proteins have more recorded interactions; essential genes are only a proxy for importance; simulated noise is not real experimental noise; undirected edges lose direction.

---

## 6. Deliverables

1. Working application with demo network
2. Test suite
3. `results/` with tables and figures, plus `docs/EVALUATION.md`
4. `README.md` with setup and run steps
5. `docs/REPORT.md`: abstract, problem, related work, method, architecture, results, limitations, future work. Every citation is opened and verified.
6. `docs/SLIDES.md`: 12 to 15 slides
7. `docs/DEMO_SCRIPT.md`: 5-minute walkthrough with a backup plan
8. `docs/VIVA_GUIDE.md`: the whole project in plain language, one gene traced by hand, and at least 25 likely questions with honest answers
9. `docs/BUILD_LOG.md`

---

## 7. When to Stop and Ask

Spec conflict; real data unavailable; a gate fails after two serious attempts; a change to `02` or `03` is needed; anything would delete work or cost money. Otherwise continue without asking.
