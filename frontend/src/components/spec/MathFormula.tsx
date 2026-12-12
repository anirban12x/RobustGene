"use client";

import * as React from "react";
import katex from "katex";

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ tex, display = false, className = "" }: MathFormulaProps) {
  const html = React.useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      }),
    [tex, display],
  );

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

const SYMBOL_DEFS: Record<string, string> = {
  "G=(V,E,W)": "Undirected weighted biological interaction graph with nodes V, edges E, and positive weights W.",
  N: "Total number of genes (nodes) in the graph: |V|.",
  M: "Total number of undirected interactions (edges) in the graph: |E|.",
  d: "PageRank damping factor (default 0.85; range 0.10 to 0.99).",
  p: "SWI edge perturbation rate (default 0.10 = 10% of edges selected per trial).",
  K: "Number of stochastic SWI perturbation trials (default 50; capped at 30 if M > 20,000).",
  S: "Base random seed (default 42); trial k uses isolated RNG seed S + k.",
  "PR(v)": "Baseline weighted PageRank score of gene v.",
  "Stability(v)": "SWI rank stability of gene v in [0, 1]: clip(1 - std(Rank_k(v)) / N, 0, 1).",
  "Vulnerability(v)": "APT hub-dependence vulnerability of gene v in [0, 1] under single-hub removals.",
  "RobustScore(v)": "Combined reliability-adjusted score: PR(v) * Stability(v) * (1 - Vulnerability(v)).",
};

export function SymbolTerm({
  symbol,
  color = "#0F172A",
}: {
  symbol: keyof typeof SYMBOL_DEFS | string;
  color?: string;
}) {
  const def = SYMBOL_DEFS[symbol] ?? "Mathematical symbol";
  return (
    <span
      title={def}
      style={{ color }}
      className="cursor-help border-b border-dotted border-[#94A3B8] font-mono text-sm font-semibold"
    >
      {symbol}
    </span>
  );
}
