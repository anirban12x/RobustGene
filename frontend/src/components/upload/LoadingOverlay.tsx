"use client";

import { Loader2 } from "lucide-react";

const STAGES = [
  "Building graph",
  "Baseline PageRank",
  "SWI stochastic perturbation",
  "APT targeted hub removal",
  "Scoring and metrics",
];

export function LoadingOverlay({ visible }: { visible: boolean }) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40"
    >
      <div className="w-full max-w-md border border-[#0F172A] bg-white p-6">
        <div className="flex items-center gap-3 border-b border-[#CBD5E1] pb-4">
          <Loader2 className="h-5 w-5 animate-spin text-[#0F172A]" />
          <div>
            <h2 className="font-mono text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
              Running Perturbation Analysis
            </h2>
            <p className="text-xs text-[#475569]">
              Executing deterministic baseline, SWI, and APT pipeline...
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2 font-mono text-xs text-[#0F172A]">
          {STAGES.map((stage, idx) => (
            <li key={stage} className="flex items-center gap-2.5">
              <span className="inline-block h-2 w-2 bg-[#1D4ED8]" />
              <span>0{idx + 1} · {stage}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
