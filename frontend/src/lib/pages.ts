export interface PageDef {
  num: string;
  slug: string;
  href: string;
  title: string;
  objective: string;
  inOneSentence: string;
  tourNote: string;
}

export const SITE_PAGES: PageDef[] = [
  {
    num: "01",
    slug: "overview",
    href: "/",
    title: "Overview",
    objective: "Problem statement, objectives, core contribution, and end-to-end RobustGene pipeline.",
    inOneSentence:
      "RobustGene measures how stable PageRank gene rankings remain under edge noise and single-hub removal.",
    tourNote: "Start here: state the research question and show the 4-stage pipeline diagram.",
  },
  {
    num: "02",
    slug: "background",
    href: "/background",
    title: "Background",
    objective: "Biological interaction networks, centrality-lethality, PageRank, and sources of PPI noise.",
    inOneSentence:
      "Biological PPI networks are scale-free and noisy, so topology-only centrality scores need reliability checks.",
    tourNote: "Explain why false positives, missing edges, and hub skew affect gene prioritization.",
  },
  {
    num: "03",
    slug: "literature",
    href: "/literature",
    title: "Literature Review",
    objective: "Fifteen opened and verified papers spanning PageRank, biological propagation, and network robustness.",
    inOneSentence:
      "Prior work establishes PageRank for gene prioritization and shows centrality degrades unevenly under network noise.",
    tourNote: "Filter by theme or show the 1999–2023 timeline of verified papers.",
  },
  {
    num: "04",
    slug: "research-gap",
    href: "/research-gap",
    title: "Research Gap",
    objective: "Comparison matrix of existing prioritization methods against RobustGene.",
    inOneSentence:
      "Existing methods output static rankings or require multi-omics data, leaving per-gene topological reliability unmeasured.",
    tourNote: "Point out the exact gap row in the comparison matrix.",
  },
  {
    num: "05",
    slug: "requirements",
    href: "/requirements",
    title: "Requirements",
    objective: "Functional (FR01–FR13) and non-functional (NFR01–NFR04) requirements mapped to evaluation stages.",
    inOneSentence:
      "Stage 1 fulfills demo, graph, scatter, table, and trace requirements while gating custom upload and sliders to Stage 2.",
    tourNote: "Highlight which requirements are active in Stage 1 vs. scheduled for Stage 2.",
  },
  {
    num: "06",
    slug: "thought-process",
    href: "/thought-process",
    title: "Thought Process",
    objective: "Key engineering and mathematical design decisions, including problems caught during testing.",
    inOneSentence:
      "Honest testing led us to single-hub removal, no min-max scaling, and framing RobustGene as reliability measurement.",
    tourNote: "Walk through the 4 design decisions and the Section 10 spec reconciliation.",
  },
  {
    num: "07",
    slug: "models",
    href: "/models",
    title: "Models Studied",
    objective: "Comparison of centrality and propagation models examined, with reasons for inclusion or exclusion.",
    inOneSentence:
      "We use weighted undirected PageRank as the baseline and include Degree and Mean PageRank as planned Stage 3 baselines.",
    tourNote: "Explain why weighted PageRank was chosen over unweighted degree or black-box ML.",
  },
  {
    num: "08",
    slug: "methodology",
    href: "/methodology",
    title: "Methodology",
    objective: "Step-by-step pipeline with explicit inputs, processes, and outputs for every module.",
    inOneSentence:
      "Each run executes deterministic graph construction, baseline PageRank, SWI, APT, and Robust Score assembly.",
    tourNote: "Trace the data objects from CSV rows through SWI/APT to GeneResult.",
  },
  {
    num: "09",
    slug: "architecture",
    href: "/architecture",
    title: "Architecture",
    objective: "System architecture, backend/frontend module structure, API contracts, and request sequence.",
    inOneSentence:
      "FastAPI runs pure Python algorithms in a threadpool and serves a strict-typed Next.js 14 light-mode interface.",
    tourNote: "Note the separation between backend/app/algorithms/ and FastAPI endpoints.",
  },
  {
    num: "10",
    slug: "algorithms",
    href: "/algorithms",
    title: "Algorithms",
    objective: "Exact formulas, pseudocode, complexity, edge cases, step-through visual, and TP53 hand trace.",
    inOneSentence:
      "Every score is deterministic for a fixed seed and verifiable by hand, as shown on TP53 in the 7-gene network.",
    tourNote: "Use Step / Pause / Reset on the 7-gene visual and show TP53 = 0.196, Vuln = 0.109.",
  },
  {
    num: "11",
    slug: "prototype",
    href: "/prototype",
    title: "Prototype",
    objective: "Early prototype (illustrative data): run the 7-gene sample or 500-gene synthetic demo network.",
    inOneSentence:
      "The Stage 1 prototype runs live backend PageRank, SWI, and APT in under 1 second with full per-gene traceability.",
    tourNote: "Run the 500-gene synthetic demo and click Trace on GENE007.",
  },
  {
    num: "12",
    slug: "evaluation-plan",
    href: "/evaluation-plan",
    title: "Evaluation Plan",
    objective: "Planned synthetic and Yeast PPI benchmarks, metrics, and strict rules for claiming improvement.",
    inOneSentence:
      "Superiority over PageRank will only be claimed in Stage 3 if 95% paired-difference confidence intervals exceed zero.",
    tourNote: "Show the STRING v12.0 + SGD dataset counts and Section 5.5 claim table.",
  },
  {
    num: "13",
    slug: "project-plan",
    href: "/project-plan",
    title: "Project Plan",
    objective: "Four-evaluation timeline, completed milestones, Stage 2/3 roadmap, and risk mitigations.",
    inOneSentence:
      "7th Midterm and 7th Final deliverables are complete; 8th Semester focuses on Yeast evaluation and ablations.",
    tourNote: "Show the 4-evaluation timeline and risk mitigation table.",
  },
  {
    num: "14",
    slug: "limitations",
    href: "/limitations",
    title: "Limitations & Future Work",
    objective: "Scientific and engineering limitations stated plainly alongside 8th-semester next steps.",
    inOneSentence:
      "PPI study bias, essentiality proxies, undirected edges, and uniform noise models bound what the current prototype claims.",
    tourNote: "State the four scientific limitations clearly before Q&A.",
  },
  {
    num: "15",
    slug: "notation",
    href: "/notation",
    title: "Notation & Glossary",
    objective: "Standardized mathematical symbols (KaTeX) and domain glossary used across the project.",
    inOneSentence:
      "Consistent color-coded notation maps every formula symbol directly to its algorithm and UI column.",
    tourNote: "Reference page for any symbol questions during viva.",
  },
  {
    num: "16",
    slug: "references",
    href: "/references",
    title: "References",
    objective: "Complete bibliography of opened, verified papers and official dataset sources.",
    inOneSentence:
      "All fifteen academic citations and two public biological datasets were opened and verified directly.",
    tourNote: "Point out DOI links and dataset licences (CC BY 4.0).",
  },
];
