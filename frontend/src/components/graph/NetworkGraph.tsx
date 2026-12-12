"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { GeneResult, GraphData } from "@/lib/types";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center text-sm text-slate-400">
      Loading network canvas...
    </div>
  ),
});

interface NetworkGraphProps {
  graphData: GraphData;
  genes: GeneResult[];
}

interface ForceNode {
  id: string;
  baselineScore: number;
  baselineRank: number;
  robustRank: number;
  color: string;
  val: number;
}

function getNodeColor(gene: GeneResult): string {
  if (gene.robust_rank <= 10) return "#10B981";
  if (gene.robust_rank > gene.baseline_rank) return "#F43F5E";
  return "#94A3B8";
}

export function NetworkGraph({ graphData, genes }: NetworkGraphProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [dimensions, setDimensions] = React.useState({ width: 520, height: 380 });
  const [hovered, setHovered] = React.useState<ForceNode | null>(null);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0) {
        setDimensions({ width: Math.floor(rect.width), height: 380 });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const copiedData = React.useMemo(() => {
    const geneMap = new Map(genes.map((g) => [g.id, g]));
    const maxScore = Math.max(...genes.map((g) => g.baseline_score), 1e-6);

    const nodes: ForceNode[] = graphData.nodes.map((n) => {
      const g = geneMap.get(n.id);
      const baselineScore = g?.baseline_score ?? 0;
      const baselineRank = g?.baseline_rank ?? 0;
      const robustRank = g?.robust_rank ?? 0;
      return {
        id: n.id,
        baselineScore,
        baselineRank,
        robustRank,
        color: g ? getNodeColor(g) : "#94A3B8",
        val: Math.max(1, (baselineScore / maxScore) * 14),
      };
    });

    const links = graphData.links.map((l) => ({
      source: l.source,
      target: l.target,
      weight: l.weight,
    }));

    return { nodes, links };
  }, [graphData, genes]);

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Network Topology</CardTitle>
        <CardDescription>
          Node size is proportional to baseline PageRank score.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <div
          ref={containerRef}
          className="relative w-full overflow-hidden rounded-md border border-slate-800 bg-slate-950"
          style={{ height: 380 }}
        >
          <ForceGraph2D
            width={dimensions.width}
            height={dimensions.height}
            graphData={copiedData}
            backgroundColor="#020617"
            nodeRelSize={3}
            nodeVal={(node) => (node as ForceNode).val}
            nodeColor={(node) => (node as ForceNode).color}
            linkColor={() => "rgba(148, 163, 184, 0.22)"}
            linkWidth={0.8}
            cooldownTicks={80}
            nodeLabel={() => ""}
            onNodeHover={(node) => setHovered((node as ForceNode | null) ?? null)}
          />

          {hovered && (
            <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs shadow-lg">
              <div className="font-mono font-semibold text-slate-100">{hovered.id}</div>
              <div className="mt-1 text-slate-300">
                Baseline Rank: <span className="font-medium text-slate-100">#{hovered.baselineRank}</span>
              </div>
              <div className="text-slate-300">
                Robust Rank: <span className="font-medium text-emerald-400">#{hovered.robustRank}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" />
            Robust Top 10
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F43F5E]" />
            Demoted (Robust Rank &gt; Baseline Rank)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#94A3B8]" />
            Unchanged or Promoted (Outside Top 10)
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
