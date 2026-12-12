"use client";

import * as React from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { MathFormula, SymbolTerm } from "@/components/spec/MathFormula";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const SAMPLE_STEPS = [
  {
    step: 0,
    label: "STEP 0 · BASE GRAPH G=(V,E,W)",
    color: "#0F172A",
    description:
      "Construct undirected weighted graph from the 7-gene Sample CSV (N=7 nodes, M=10 edges; TP53 has 4 edges totaling weight 3.44).",
    values: [
      { gene: "TP53", val: "deg=4, w_sum=3.44" },
      { gene: "EP300", val: "deg=3, w_sum=2.60" },
      { gene: "EGFR", val: "deg=3, w_sum=2.27" },
      { gene: "SOS1", val: "deg=2, w_sum=1.66" },
    ],
  },
  {
    step: 1,
    label: "STEP 1 · BASELINE PAGERANK PR(v)",
    color: "#1D4ED8",
    description:
      "Run nx.pagerank(G, alpha=0.85, weight='weight', max_iter=1000, tol=1e-10). Round to 12 decimals and break ties alphabetically.",
    values: [
      { gene: "TP53", val: "PR=0.195969 (Rank #1)" },
      { gene: "EP300", val: "PR=0.149913 (Rank #2)" },
      { gene: "EGFR", val: "PR=0.149141 (Rank #3)" },
      { gene: "SOS1", val: "PR=0.116748 (Rank #7)" },
    ],
  },
  {
    step: 2,
    label: "STEP 2 · SWI PERTURBATION (K=50, p=0.10, S=42)",
    color: "#B45309",
    description:
      "For k=1..50, select max(1, round(0.10 * 10))=1 edge using rng=default_rng(42+k); remove or reweight x Uniform(0.5, 1.5) with 50/50 chance.",
    values: [
      { gene: "TP53", val: "Stab=0.9661, Top10=100%" },
      { gene: "EP300", val: "High rank consistency" },
      { gene: "EGFR", val: "Moderate rank swap" },
      { gene: "SOS1", val: "Remains peripheral" },
    ],
  },
  {
    step: 3,
    label: "STEP 3 · APT HUB REMOVAL (5 HUBS REMOVED 1-BY-1)",
    color: "#6D28D9",
    description:
      "Remove each of top min(6, 100, max(5, ceil(0.05*7)))=5 hubs one at a time. Normalize shift by expected = PR(i) / (1 - PR(h)).",
    values: [
      { gene: "TP53", val: "Vuln=0.109202" },
      { gene: "EP300", val: "Vuln=0.072207" },
      { gene: "EGFR", val: "Vuln=0.139579" },
      { gene: "SOS1", val: "Vuln=0.160550" },
    ],
  },
  {
    step: 4,
    label: "STEP 4 · ROBUST SCORE ASSEMBLY",
    color: "#0F766E",
    description:
      "Compute RobustScore(v) = PR(v) * Stability(v) * (1 - Vulnerability(v)) from unrounded values and assign robust_rank.",
    values: [
      { gene: "TP53", val: "0.195969 * Stab * (1 - 0.109202)" },
      { gene: "EP300", val: "Low hub dependence (0.072)" },
      { gene: "EGFR", val: "Higher hub penalty (0.140)" },
      { gene: "SOS1", val: "Highest vuln (0.161), Rank #7" },
    ],
  },
];

export default function AlgorithmsPage() {
  const [activeStep, setActiveStep] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => {
        if (prev >= SAMPLE_STEPS.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => clearInterval(timer);
  }, [playing]);

  const current = SAMPLE_STEPS[activeStep];

  return (
    <PageFrame slug="algorithms">
      {/* Formulas */}
      <Panel code="ALG 10.1" title="Mathematical Specification" rightLabel="KATEX · COLOR-CODED" important>
        <div className="mb-4 flex flex-wrap gap-3 text-xs">
          <span>Hover symbols:</span>
          <SymbolTerm symbol="G=(V,E,W)" />
          <SymbolTerm symbol="d" color="#1D4ED8" />
          <SymbolTerm symbol="p" color="#B45309" />
          <SymbolTerm symbol="K" color="#B45309" />
          <SymbolTerm symbol="S" color="#B45309" />
          <SymbolTerm symbol="PR(v)" color="#1D4ED8" />
          <SymbolTerm symbol="Stability(v)" color="#B45309" />
          <SymbolTerm symbol="Vulnerability(v)" color="#6D28D9" />
          <SymbolTerm symbol="RobustScore(v)" color="#0F766E" />
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="border border-[#CBD5E1] border-l-4 border-l-[#1D4ED8] p-3">
            <div className="font-mono text-xs font-semibold text-[#1D4ED8]">
              1. BASELINE PAGERANK — &ldquo;How popular is this gene?&rdquo;
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              A gene gets a higher score when other high-scoring genes connect to it with strong edge weights.
            </p>
            <div className="mt-2 overflow-x-auto text-sm">
              <MathFormula
                display
                tex={String.raw`\color{#1D4ED8}{PR(v)} = \frac{1-d}{N} + d \sum_{u \in Nbr(v)} PR(u)\,\frac{W(u,v)}{\sum_{w \in Nbr(u)} W(u,w)}`}
              />
            </div>
          </div>

          <div className="border border-[#CBD5E1] border-l-4 border-l-[#B45309] p-3">
            <div className="font-mono text-xs font-semibold text-[#B45309]">
              2. SWI STABILITY — &ldquo;Does its rank survive 50 random shakes?&rdquo;
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              1.0 means its rank barely moved across K noisy networks; lower means its rank wobbled.
            </p>
            <div className="mt-2 overflow-x-auto text-sm">
              <MathFormula
                display
                tex={String.raw`\color{#B45309}{Stability(v)} = \mathrm{clip}\!\left(1 - \frac{\sqrt{\frac{1}{K}\sum_{k=1}^{K}(Rank_k(v)-\overline{Rank}(v))^2}}{N},\,0,\,1\right)`}
              />
            </div>
          </div>

          <div className="border border-[#CBD5E1] border-l-4 border-l-[#6D28D9] p-3">
            <div className="font-mono text-xs font-semibold text-[#6D28D9]">
              3. APT VULNERABILITY — &ldquo;Does it collapse if a top hub is deleted?&rdquo;
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              0.0 means independent of top hubs; closer to 1.0 means its score depended heavily on a deleted hub.
            </p>
            <div className="mt-2 overflow-x-auto text-sm">
              <MathFormula
                display
                tex={String.raw`\color{#6D28D9}{Vulnerability(i)} = \min\!\left(1,\;\mathrm{mean}_{h \neq i}\frac{\left|PR_h(i) - \frac{PR(i)}{1-PR(h)}\right|}{\frac{PR(i)}{1-PR(h)}}\right)`}
              />
            </div>
          </div>

          <div className="border border-[#CBD5E1] border-l-4 border-l-[#0F766E] p-3">
            <div className="font-mono text-xs font-semibold text-[#0F766E]">
              4. ROBUST SCORE — &ldquo;Popularity × Stability × Independence&rdquo;
            </div>
            <p className="mt-1 text-xs text-[#475569]">
              Combines baseline importance with both reliability checks so unstable or hub-dependent genes drop.
            </p>
            <div className="mt-2 overflow-x-auto text-sm">
              <MathFormula
                display
                tex={String.raw`\color{#0F766E}{RobustScore(v)} = \color{#1D4ED8}{PR(v)} \times \color{#B45309}{Stability(v)} \times \left(1 - \color{#6D28D9}{Vulnerability(v)}\right)`}
              />
            </div>
          </div>
        </div>
      </Panel>

      {/* Interactive Step-Through Visual */}
      <Panel code="ALG 10.2" title="Step-Through Execution on 7-Gene Sample Network" rightLabel="INTERACTIVE · 120MS">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause className="mr-1.5 h-3.5 w-3.5" /> : <Play className="mr-1.5 h-3.5 w-3.5" />}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setActiveStep((s) => (s + 1) % SAMPLE_STEPS.length);
            }}
          >
            <StepForward className="mr-1.5 h-3.5 w-3.5" />
            Step ({activeStep + 1}/{SAMPLE_STEPS.length})
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setPlaying(false);
              setActiveStep(0);
            }}
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset
          </Button>
        </div>

        <div
          className="border border-[#0F172A] border-l-4 bg-white p-4 transition-colors duration-120"
          style={{ borderLeftColor: current.color }}
        >
          <div className="font-mono text-xs font-semibold uppercase" style={{ color: current.color }}>
            {current.label}
          </div>
          <p className="mt-1 text-sm text-[#0F172A]">{current.description}</p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {current.values.map((item) => (
              <div key={item.gene} className="border border-[#CBD5E1] bg-[#F1F5F9] p-2.5">
                <div className="font-mono text-xs font-semibold text-[#0F172A]">{item.gene}</div>
                <div className="mt-0.5 font-mono text-xs text-[#475569]">{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {/* Pseudocode & Complexity */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel code="ALG 10.3" title="Pseudocode (SWI & APT)" rightLabel="DETERMINISTIC">
          <pre className="overflow-x-auto border border-[#CBD5E1] bg-[#F1F5F9] p-3 font-mono text-xs leading-relaxed text-[#0F172A]">
{`# SWI: Stochastic Weight & Interaction Perturbation
for k in 1 .. K:
  rng = numpy.random.default_rng(S + k)
  G_k = G.copy()
  edges = sorted((min(u, v), max(u, v)) for u, v in G_k.edges())
  select max(1, round(p * M)) edges without replacement
  for (u, v) in selected:
    if rng.random() < 0.5: G_k.remove_edge(u, v)
    else: G_k[u][v].weight *= rng.uniform(0.5, 1.5)
  ranks[k] = rank_scores(pagerank(G_k, alpha=d))

# APT: Single-Hub Removal
hubs = top min(N - 1, 100, max(5, ceil(top_k * N))) genes
for h in hubs:
  G_h = G.copy(); G_h.remove_node(h)
  pr_h = pagerank(G_h, alpha=d)
  for i != h:
    expected = PR[i] / (1 - PR[h])
    change[i].append(abs(pr_h[i] - expected) / expected)`}
          </pre>
        </Panel>

        <Panel code="ALG 10.4" title="Complexity & Edge Cases" rightLabel="02_ALGORITHMS.MD">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Step</TableHead>
                <TableHead>Time Complexity</TableHead>
                <TableHead>Extra Memory</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-semibold">Baseline PageRank</TableCell>
                <TableCell className="font-mono text-xs">O(I(V + E))</TableCell>
                <TableCell className="font-mono text-xs">O(V)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-semibold">SWI (K trials)</TableCell>
                <TableCell className="font-mono text-xs">O(K * I(V + E))</TableCell>
                <TableCell className="font-mono text-xs">O(K * V)</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-semibold">APT (h hubs)</TableCell>
                <TableCell className="font-mono text-xs">O(h * I(V + E))</TableCell>
                <TableCell className="font-mono text-xs">O(h * V)</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div className="mt-3 space-y-1.5 text-xs text-[#475569]">
            <p><strong>Edge cases handled:</strong> self-loops dropped; duplicate undirected edges merged by max weight; isolated nodes teleport uniformly; M &gt; 20,000 caps K at 30; ties broken by 12-decimal rounding then gene ID.</p>
          </div>
        </Panel>
      </div>

      {/* Reference Check & Hand Trace */}
      <Panel code="ALG 10.5" title="Sample Network Reference Check (TP53 Hand Trace)" rightLabel="TOLERANCE <= 0.001">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Gene ID</TableHead>
              <TableHead className="text-right">Baseline Rank</TableHead>
              <TableHead className="text-right">PageRank PR(v)</TableHead>
              <TableHead className="text-right">Vulnerability(v)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              ["TP53", "1", "0.196", "0.109"],
              ["EP300", "2", "0.150", "0.072"],
              ["EGFR", "3", "0.149", "0.140"],
              ["GRB2", "4", "0.133", "0.081"],
              ["MDM2", "5", "0.131", "0.072"],
              ["BRCA1", "6", "0.124", "0.060"],
              ["SOS1", "7", "0.117", "0.161"],
            ].map(([g, r, pr, v]) => (
              <TableRow key={g}>
                <TableCell className="font-mono font-semibold">{g}</TableCell>
                <TableCell className="text-right font-mono tabular-nums">#{r}</TableCell>
                <TableCell className="text-right font-mono tabular-nums text-[#1D4ED8]">{pr}</TableCell>
                <TableCell className="text-right font-mono tabular-nums text-[#6D28D9]">{v}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="mt-3">
          <Callout tag="DECISION">
            Verified by <code>backend/test_algo.py::test_sample_csv_matches_reference_section_10</code> within 0.001. Removing all hubs at once is explicitly avoided because it would force hubs to score 0 by construction.
          </Callout>
        </div>
      </Panel>
    </PageFrame>
  );
}
