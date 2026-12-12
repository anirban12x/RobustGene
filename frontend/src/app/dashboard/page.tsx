"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { MetricCards } from "@/components/charts/MetricCards";
import { ScatterPlot } from "@/components/charts/ScatterPlot";
import { NetworkGraph } from "@/components/graph/NetworkGraph";
import { GeneDataTable } from "@/components/tables/GeneDataTable";
import { Button } from "@/components/ui/button";
import { useRobustGeneStore } from "@/lib/store";

export default function DashboardPage() {
  const router = useRouter();
  const {
    filename,
    isDemo,
    stats,
    graphData,
    analysisResults,
    parameters,
  } = useRobustGeneStore();

  React.useEffect(() => {
    if (!analysisResults || !graphData || !stats) {
      router.replace("/");
    }
  }, [analysisResults, graphData, stats, router]);

  if (!analysisResults || !graphData || !stats) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-50">
              Reliability Dashboard
            </h1>
            {isDemo && (
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-amber-300">
                Synthetic Data
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Dataset: <span className="font-mono text-slate-200">{filename}</span> ·{" "}
            {stats.total_nodes} nodes · {stats.total_edges} edges · Seed{" "}
            <span className="font-mono text-slate-200">{analysisResults.seed_used}</span> ·
            Variants used:{" "}
            <span className="font-mono text-slate-200">
              {analysisResults.num_variants_used}
            </span>
          </p>
        </div>

        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            New Analysis
          </Button>
        </Link>
      </div>

      {analysisResults.num_variants_used < parameters.num_variants && (
        <div className="flex items-center gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <Info className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Large network (&gt; 20,000 edges): SWI variants were capped at{" "}
            {analysisResults.num_variants_used} instead of the requested{" "}
            {parameters.num_variants}.
          </span>
        </div>
      )}

      <MetricCards
        metrics={analysisResults.metrics}
        executionTimeMs={analysisResults.execution_time_ms}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <NetworkGraph graphData={graphData} genes={analysisResults.genes} />
        <ScatterPlot genes={analysisResults.genes} />
      </div>

      <GeneDataTable genes={analysisResults.genes} />
    </div>
  );
}
