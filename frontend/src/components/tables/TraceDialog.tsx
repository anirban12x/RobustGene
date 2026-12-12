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
          <DialogTitle className="font-mono text-sm uppercase tracking-wider">
            SCORE TRACE · <span className="text-[#0F766E]">{gene.id}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4 text-sm">
          <div className="border border-[#0F172A] bg-[#F1F5F9] p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-[#475569]">
              PR(v) x Stability(v) x (1 - Vulnerability(v))
            </p>
            <p className="mt-2 font-mono text-base font-semibold text-[#0F172A]">
              <span className="text-[#1D4ED8]">{gene.baseline_score.toFixed(4)}</span> x{" "}
              <span className="text-[#B45309]">{gene.stability_score.toFixed(4)}</span> x (1 -{" "}
              <span className="text-[#6D28D9]">{gene.vulnerability_score.toFixed(4)}</span>) ≈{" "}
              <span className="text-[#0F766E]">{computed.toFixed(4)}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="border border-[#CBD5E1] bg-white p-3">
              <div className="font-mono text-[#475569]">BASELINE PAGERANK</div>
              <div className="mt-1 font-mono font-semibold text-[#1D4ED8]">{gene.baseline_score}</div>
              <div className="mt-0.5 font-mono text-[#475569]">Baseline Rank: #{gene.baseline_rank}</div>
            </div>
            <div className="border border-[#CBD5E1] bg-white p-3">
              <div className="font-mono text-[#475569]">STABILITY (SWI)</div>
              <div className="mt-1 font-mono font-semibold text-[#B45309]">{gene.stability_score}</div>
              <div className="mt-0.5 font-mono text-[#475569]">
                Top-10 Freq: {(gene.top10_frequency * 100).toFixed(1)}%
              </div>
            </div>
            <div className="border border-[#CBD5E1] bg-white p-3">
              <div className="font-mono text-[#475569]">VULNERABILITY (APT)</div>
              <div className="mt-1 font-mono font-semibold text-[#6D28D9]">{gene.vulnerability_score}</div>
            </div>
            <div className="border border-[#CBD5E1] bg-white p-3">
              <div className="font-mono text-[#475569]">ROBUST SCORE (UNROUNDED)</div>
              <div className="mt-1 font-mono font-semibold text-[#0F766E]">{gene.robust_score}</div>
              <div className="mt-0.5 font-mono text-[#475569]">Robust Rank: #{gene.robust_rank}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
