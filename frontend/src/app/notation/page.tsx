import { MathFormula } from "@/components/spec/MathFormula";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function NotationPage() {
  const symbols = [
    ["G = (V, E, W)", "#0F172A", "Undirected weighted biological interaction graph"],
    ["N = |V|", "#0F172A", "Number of genes (nodes); Stage 1/2 API range 5 to 5,000"],
    ["M = |E|", "#0F172A", "Number of undirected edges; Stage 1/2 API range 10 to 50,000"],
    ["d", "#1D4ED8", "PageRank damping factor (default 0.85; range 0.10 to 0.99)"],
    ["p", "#B45309", "SWI edge perturbation rate (default 0.10; range 0.01 to 0.50)"],
    ["K", "#B45309", "Number of SWI trials (default 50; capped at 30 when M > 20,000)"],
    ["S", "#B45309", "Base random seed (default 42); trial k uses RNG seed S + k"],
    ["PR(v)", "#1D4ED8", "Baseline weighted PageRank score of gene v"],
    ["Stability(v)", "#B45309", "SWI rank stability in [0, 1] via population std divided by N"],
    ["Vulnerability(v)", "#6D28D9", "APT hub-dependence in [0, 1] under single-hub removals"],
    ["RobustScore(v)", "#0F766E", "PR(v) * Stability(v) * (1 - Vulnerability(v))"],
  ];

  return (
    <PageFrame slug="notation">
      <Panel code="NOT 15.1" title="Mathematical Notation (Color-Coded)" rightLabel="KATEX" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Symbol</TableHead>
              <TableHead>KaTeX Render</TableHead>
              <TableHead>Definition</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {symbols.map(([sym, col, def]) => (
              <TableRow key={sym}>
                <TableCell className="font-mono text-xs font-semibold" style={{ color: col }}>
                  {sym}
                </TableCell>
                <TableCell>
                  <MathFormula tex={sym} />
                </TableCell>
                <TableCell className="text-xs text-[#0F172A]">{def}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Panel code="GLOS 15.2" title="Domain Glossary">
        <dl className="grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
          <div className="border border-[#CBD5E1] p-3">
            <dt className="font-mono font-semibold text-[#B45309]">SWI (Stability-Weighted Influence)</dt>
            <dd className="mt-1 text-[#475569]">
              Stochastic edge perturbation measuring how consistently a gene holds its PageRank rank across K noisy network variants.
            </dd>
          </div>
          <div className="border border-[#CBD5E1] p-3">
            <dt className="font-mono font-semibold text-[#6D28D9]">APT (Adversarial Perturbation Testing)</dt>
            <dd className="mt-1 text-[#475569]">
              Single-hub knockout analysis measuring how strongly a gene&apos;s score depends on top hubs (refers to network perturbation, not cybersecurity).
            </dd>
          </div>
          <div className="border border-[#CBD5E1] p-3">
            <dt className="font-mono font-semibold text-[#047857]">Top-10 Frequency</dt>
            <dd className="mt-1 text-[#475569]">
              Share of the K noisy SWI runs in which a gene ranks in the top min(10, N). Shown for diagnostics; not in RobustScore.
            </dd>
          </div>
          <div className="border border-[#CBD5E1] p-3">
            <dt className="font-mono font-semibold text-[#0F172A]">Essential Gene (SGD)</dt>
            <dd className="mt-1 text-[#475569]">
              Yeast ORF annotated with a null-mutant inviable phenotype in the Saccharomyces Genome Database.
            </dd>
          </div>
        </dl>
      </Panel>
    </PageFrame>
  );
}
