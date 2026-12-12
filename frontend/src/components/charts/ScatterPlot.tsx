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
import { Panel } from "@/components/spec/Panel";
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
    <Panel code="FIG 11.2" title="Baseline Rank vs. Robust Rank" rightLabel="Y=X DIAGONAL">
      <div className="space-y-2">
        <div className="h-[380px] w-full border border-[#CBD5E1] bg-white p-2">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 12, right: 16, bottom: 20, left: 8 }}>
              <CartesianGrid stroke="#E2E8F0" />
              <XAxis
                type="number"
                dataKey="baseline_rank"
                name="Baseline Rank"
                domain={[1, Math.max(2, n)]}
                stroke="#0F172A"
                tick={{ fill: "#475569", fontSize: 11 }}
                label={{
                  value: "Baseline Rank (1 = highest)",
                  position: "insideBottom",
                  offset: -10,
                  fill: "#0F172A",
                  fontSize: 11,
                }}
              />
              <YAxis
                type="number"
                dataKey="robust_rank"
                name="Robust Rank"
                domain={[1, Math.max(2, n)]}
                stroke="#0F172A"
                tick={{ fill: "#475569", fontSize: 11 }}
                label={{
                  value: "Robust Rank (1 = highest)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#0F172A",
                  fontSize: 11,
                }}
              />
              <ReferenceLine
                segment={[
                  { x: 1, y: 1 },
                  { x: Math.max(2, n), y: Math.max(2, n) },
                ]}
                stroke="#0F172A"
                strokeDasharray="4 4"
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3", stroke: "#475569" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const pt = payload[0].payload as ScatterPoint;
                  return (
                    <div className="border border-[#0F172A] bg-white px-3 py-2 text-xs">
                      <div className="font-mono font-semibold text-[#0F172A]">{pt.id}</div>
                      <div className="mt-1 font-mono text-[#475569]">
                        Stability: <span className="font-semibold text-[#B45309]">{pt.stability_score.toFixed(4)}</span>
                      </div>
                      <div className="font-mono text-[#475569]">
                        Vulnerability: <span className="font-semibold text-[#6D28D9]">{pt.vulnerability_score.toFixed(4)}</span>
                      </div>
                      <div className="mt-0.5 font-mono text-[#0F172A]">
                        Rank #{pt.baseline_rank} -&gt; #{pt.robust_rank}
                      </div>
                    </div>
                  );
                }}
              />
              <Scatter name="Genes" data={data} fill="#0F766E" fillOpacity={0.85} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <p className="text-xs text-[#475569]">
          Dots above the dashed diagonal were demoted; dots below were promoted.
        </p>
      </div>
    </Panel>
  );
}
