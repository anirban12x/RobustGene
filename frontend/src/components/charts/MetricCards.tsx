"use client";

import { Activity, Clock, GitCompare, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      accent: "text-slate-200",
    },
    {
      title: "Top-10 Overlap (Jaccard)",
      value: `${(metrics.top_10_overlap_jaccard * 100).toFixed(1)}%`,
      subtitle: "Shared genes in baseline & robust top 10",
      icon: Activity,
      accent: "text-emerald-400",
    },
    {
      title: "Average Stability",
      value: metrics.avg_stability.toFixed(4),
      subtitle: "Mean rank stability across SWI trials",
      icon: ShieldCheck,
      accent: "text-emerald-400",
    },
    {
      title: "Execution Time",
      value: `${(executionTimeMs / 1000).toFixed(2)}s`,
      subtitle: `${executionTimeMs} ms total backend runtime`,
      icon: Clock,
      accent: "text-slate-200",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-slate-400">
                {card.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold tabular-nums ${card.accent}`}>
                {card.value}
              </div>
              <p className="mt-1 text-xs text-slate-400">{card.subtitle}</p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
