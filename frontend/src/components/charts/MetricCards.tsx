"use client";

import { Activity, Clock, GitCompare, ShieldCheck } from "lucide-react";
import { Panel } from "@/components/spec/Panel";
import type { MetricsSummary } from "@/lib/types";

interface MetricCardsProps {
  metrics: MetricsSummary;
  executionTimeMs: number;
}

export function MetricCards({ metrics, executionTimeMs }: MetricCardsProps) {
  const cards = [
    {
      title: "Spearman Correlation",
      value: metrics.spearman_correlation.toFixed(4),
      subtitle: "Agreement between baseline & robust ranks",
      icon: GitCompare,
      color: "#1D4ED8",
    },
    {
      title: "Top-10 Overlap (Jaccard)",
      value: `${(metrics.top_10_overlap_jaccard * 100).toFixed(1)}%`,
      subtitle: "Shared genes in baseline & robust top 10",
      icon: Activity,
      color: "#047857",
    },
    {
      title: "Average Stability",
      value: metrics.avg_stability.toFixed(4),
      subtitle: "Mean rank stability across SWI trials",
      icon: ShieldCheck,
      color: "#B45309",
    },
    {
      title: "Execution Time",
      value: `${(executionTimeMs / 1000).toFixed(2)}s`,
      subtitle: `${executionTimeMs} ms backend runtime`,
      icon: Clock,
      color: "#0F172A",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Panel key={card.title} code="KPI" title={card.title}>
            <div className="flex items-center justify-between">
              <div className="font-mono text-2xl font-semibold tabular-nums" style={{ color: card.color }}>
                {card.value}
              </div>
              <Icon className="h-4 w-4 text-[#475569]" />
            </div>
            <p className="mt-1 text-xs text-[#475569]">{card.subtitle}</p>
          </Panel>
        );
      })}
    </div>
  );
}
