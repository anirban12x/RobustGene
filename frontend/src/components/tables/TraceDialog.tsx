"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GeneResult } from "@/lib/types";

interface TraceDialogProps {
  gene: GeneResult | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TraceDialog({ gene, open, onOpenChange }: TraceDialogProps) {
  if (!gene) return null;

  const computed =
    gene.baseline_score * gene.stability_score * (1 - gene.vulnerability_score);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Score Trace: <span className="font-mono text-emerald-400">{gene.id}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4 text-sm">
          <div className="rounded-md border border-slate-800 bg-slate-950 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">
              Formula: PR(v) × Stability(v) × (1 − Vulnerability(v))
            </p>
            <p className="mt-2 font-mono text-base text-slate-100">
              {gene.baseline_score.toFixed(4)} × {gene.stability_score.toFixed(4)} × (1 −{" "}
              {gene.vulnerability_score.toFixed(4)}) ≈{" "}
              <span className="font-semibold text-emerald-400">
                {computed.toFixed(4)}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-slate-400">Baseline PageRank</div>
              <div className="mt-1 font-mono text-slate-100">{gene.baseline_score}</div>
              <div className="mt-0.5 text-slate-400">Baseline Rank: #{gene.baseline_rank}</div>
            </div>
            <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-slate-400">Stability (SWI)</div>
              <div className="mt-1 font-mono text-emerald-400">{gene.stability_score}</div>
              <div className="mt-0.5 text-slate-400">
                Top-10 Freq: {(gene.top10_frequency * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-slate-400">Vulnerability (APT)</div>
              <div className="mt-1 font-mono text-rose-400">{gene.vulnerability_score}</div>
            </div>
            <div className="rounded-md border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-slate-400">Robust Score (Unrounded)</div>
              <div className="mt-1 font-mono text-emerald-400">{gene.robust_score}</div>
              <div className="mt-0.5 text-slate-400">Robust Rank: #{gene.robust_rank}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
