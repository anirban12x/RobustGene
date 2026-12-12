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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Running Perturbation Analysis
            </h2>
            <p className="text-xs text-slate-400">
              Computing baseline, stochastic, and hub-removal rankings...
            </p>
          </div>
        </div>

        <ul className="mt-5 space-y-2 border-t border-slate-800 pt-4 text-sm text-slate-300">
          {STAGES.map((stage) => (
            <li key={stage} className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
              <span>{stage}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
