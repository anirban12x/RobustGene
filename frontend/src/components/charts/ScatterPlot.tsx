"use client";

import * as React from "react";
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { GeneResult } from "@/lib/types";

interface ScatterPlotProps {
  genes: GeneResult[];
}

interface ScatterPoint {
  id: string;
  baseline_rank: number;
  robust_rank: number;
  stability_score: number;
  vulnerability_score: number;
}

export function ScatterPlot({ genes }: ScatterPlotProps) {
  const n = genes.length;
  const data = React.useMemo<ScatterPoint[]>(
    () =>
      genes.map((g) => ({
        id: g.id,
        baseline_rank: g.baseline_rank,
        robust_rank: g.robust_rank,
        stability_score: g.stability_score,
        vulnerability_score: g.vulnerability_score,
      })),
    [genes],
  );

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Baseline vs. Robust Rank</CardTitle>
        <CardDescription>
          Diagonal marks no rank change. Dots above the line were demoted; dots below were promoted.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="h-[380px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 12, right: 16, bottom: 20, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
              <XAxis
                type="number"
                dataKey="baseline_rank"
                name="Baseline Rank"
                domain={[1, Math.max(2, n)]}
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                label={{
                  value: "Baseline Rank",
                  position: "insideBottom",
                  offset: -10,
                  fill: "#94A3B8",
                  fontSize: 12,
                }}
              />
              <YAxis
                type="number"
                dataKey="robust_rank"
                name="Robust Rank"
                domain={[1, Math.max(2, n)]}
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                label={{
                  value: "Robust Rank",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#94A3B8",
                  fontSize: 12,
                }}
              />
              <ReferenceLine
                segment={[
                  { x: 1, y: 1 },
                  { x: Math.max(2, n), y: Math.max(2, n) },
                ]}
                stroke="#94A3B8"
                strokeDasharray="4 4"
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: "#475569" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const pt = payload[0].payload as ScatterPoint;
                  return (
                    <div className="rounded-md border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs shadow-lg">
                      <div className="font-mono font-semibold text-slate-100">{pt.id}</div>
                      <div className="mt-1 text-slate-300">
                        Stability:{" "}
                        <span className="font-medium text-emerald-400">
                          {pt.stability_score.toFixed(4)}
                        </span>
                      </div>
                      <div className="text-slate-300">
                        Vulnerability:{" "}
                        <span className="font-medium text-rose-400">
                          {pt.vulnerability_score.toFixed(4)}
                        </span>
                      </div>
                      <div className="mt-0.5 text-slate-400">
                        Rank #{pt.baseline_rank} → #{pt.robust_rank}
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter name="Genes" data={data} fill="#10B981" fillOpacity={0.8} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
