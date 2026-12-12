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
    objective: "What RobustGene is, why biological networks lie, and how we stress-test gene rankings in 4 simple steps.",
    inOneSentence:
      "Google's PageRank finds popular genes, and RobustGene stress-tests them so you know which top genes you can actually trust.",
    tourNote: "Start here: read the 30-second pitch and look at the Good Gene vs. Fragile Gene picture.",
  },
  {
    num: "02",
    slug: "background",
    href: "/background",
    title: "Background",
    objective: "Genes, protein networks, PageRank, and the 3 messy problems in biological data—explained without jargon.",
    inOneSentence:
      "Biological interaction maps have missing links, false links, and celebrity hubs—so a single PageRank score is not enough.",
    tourNote: "Explain the 3 data problems (fake links, missing links, celebrity hubs) using the visual diagram.",
  },
  {
    num: "03",
    slug: "literature",
    href: "/literature",
    title: "Literature Review",
    objective: "15 real, verified research papers that shaped PageRank, biological network propagation, and robustness testing.",
    inOneSentence:
      "Researchers proved PageRank works on gene networks, but also warned that noisy data can shuffle top rankings.",
    tourNote: "Filter by topic or point to the 1999-2023 timeline.",
  },
  {
    num: "04",
    slug: "research-gap",
    href: "/research-gap",
    title: "Research Gap",
    objective: "What existing tools give you vs. what is still missing—and where RobustGene fits in.",
    inOneSentence:
      "Existing methods give you a ranked list of genes, but none tell you how much each gene's rank wobbles under noise.",
    tourNote: "Highlight the RobustGene row in the comparison table.",
  },
  {
    num: "05",
    slug: "requirements",
    href: "/requirements",
    title: "Requirements",
    objective: "Everything the software must do (and what is unlocked in 7th Sem vs. 8th Sem).",
    inOneSentence:
      "Stage 1 delivers the full math engine and interactive demo; Stage 2 unlocks custom CSV uploads and parameter sliders.",
    tourNote: "Show which features are active now vs. gated for 8th Semester.",
  },
  {
    num: "06",
    slug: "thought-process",
    href: "/thought-process",
    title: "Thought Process",
    objective: "Real mistakes we caught early, why we fixed our math, and why we never exaggerate results.",
    inOneSentence:
      "Honest testing showed us how to fix hub-removal bias and frame RobustGene as a reliability meter, not magic.",
    tourNote: "Share the 4 real design fixes (1-by-1 hub removal, no min-max, honest framing, Section 10 check).",
  },
  {
    num: "07",
    slug: "models",
    href: "/models",
    title: "Models Studied",
    objective: "Which graph models we tested, which ones we kept, and which ones we left out (and why).",
    inOneSentence:
      "We use Weighted PageRank as our baseline because it is fast, transparent, and needs no extra lab data.",
    tourNote: "Contrast Weighted PageRank with Degree, LeaderRank, and ML models.",
  },
  {
    num: "08",
    slug: "methodology",
    href: "/methodology",
    title: "Methodology",
    objective: "Step-by-step recipe: what goes into each step, what happens inside, and what comes out.",
    inOneSentence:
      "Clean the network -> score with PageRank -> shake edges 50 times -> knock out hubs 1-by-1 -> compute Robust Score.",
    tourNote: "Walk through the 5 Input-Process-Output cards.",
  },
  {
    num: "09",
    slug: "architecture",
    href: "/architecture",
    title: "Architecture",
    objective: "How the website (Next.js) talks to the math engine (FastAPI locally / TypeScript on Vercel).",
    inOneSentence:
      "A clean Next.js frontend sends your gene network to a fast, deterministic math engine and plots every result.",
    tourNote: "Show the System Architecture and Request Sequence diagrams.",
  },
  {
    num: "10",
    slug: "algorithms",
    href: "/algorithms",
    title: "Algorithms",
    objective: "The exact formulas in plain English + KaTeX, an interactive step-by-step animation, and TP53 traced by hand.",
    inOneSentence:
      "Every number is 100% repeatable for a fixed seed and can be verified by hand on the 7-gene TP53 example.",
    tourNote: "Click Step / Play on the 7-gene visual and show TP53 = 0.196, Vuln = 0.109.",
  },
  {
    num: "11",
    slug: "prototype",
    href: "/prototype",
    title: "Prototype",
    objective: "Try RobustGene live! Click a dataset, inspect the colored graph & scatter plot, and decode every number.",
    inOneSentence:
      "Run the 7-gene sample or 500-gene demo in under 1 second and click Trace on any gene to see its exact math.",
    tourNote: "Run the 500-gene demo, show the What Do These Results Mean box, and click Trace on GENE007.",
  },
  {
    num: "12",
    slug: "evaluation-plan",
    href: "/evaluation-plan",
    title: "Evaluation Plan",
    objective: "How we will test RobustGene fairly on synthetic graphs and 5,791 real Yeast proteins in 8th Semester.",
    inOneSentence:
      "We will compare 6 methods across 10+ seeds and only claim improvement if 95% confidence intervals beat PageRank.",
    tourNote: "Point out the downloaded STRING + SGD Yeast counts and strict claim rules.",
  },
  {
    num: "13",
    slug: "project-plan",
    href: "/project-plan",
    title: "Project Plan",
    objective: "Our 4-semester-milestone timeline, what is done today, and what comes next in 8th Semester.",
    inOneSentence:
      "7th Midterm and 7th Final are complete; 8th Semester focuses on large-scale Yeast benchmarks and final defense.",
    tourNote: "Show the 4-evaluation roadmap and risk mitigations.",
  },
  {
    num: "14",
    slug: "limitations",
    href: "/limitations",
    title: "Limitations & Future Work",
    objective: "What RobustGene cannot do yet—stated honestly—and how we plan to improve it.",
    inOneSentence:
      "PPI databases have study bias and lack edge direction, which we plan to address with directed graphs in future work.",
    tourNote: "State the 4 scientific limitations clearly.",
  },
  {
    num: "15",
    slug: "notation",
    href: "/notation",
    title: "Notation & Glossary",
    objective: "Every math symbol and bioinformatics term translated into plain, everyday English.",
    inOneSentence:
      "A quick cheat-sheet mapping every symbol (d, p, K, S, PR, SWI, APT) to what it actually does.",
    tourNote: "Use as a live cheat-sheet if an examiner asks about a symbol.",
  },
  {
    num: "16",
    slug: "references",
    href: "/references",
    title: "References",
    objective: "All 15 verified research papers and 2 public biological datasets with direct links.",
    inOneSentence:
      "Every single citation and dataset listed here was opened and verified directly.",
    tourNote: "Point out the DOIs and CC BY 4.0 dataset licences.",
  },
];
