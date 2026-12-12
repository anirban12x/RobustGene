"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Panel } from "@/components/spec/Panel";
import type { GeneResult, GraphData } from "@/lib/types";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center font-mono text-xs text-[#475569]">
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
  if (gene.robust_rank <= 10) return "#047857";
  if (gene.robust_rank > gene.baseline_rank) return "#BE123C";
  return "#64748B";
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
        color: g ? getNodeColor(g) : "#64748B",
        val: Math.max(1.5, (baselineScore / maxScore) * 14),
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
    <Panel code="FIG 11.1" title="Network Topology" rightLabel="NODE SIZE ~ PR(v)">
      <div className="space-y-3">
        <div
          ref={containerRef}
          className="bg-diagram-grid relative w-full overflow-hidden border border-[#CBD5E1]"
          style={{ height: 380 }}
        >
          <ForceGraph2D
            width={dimensions.width}
            height={dimensions.height}
            graphData={copiedData}
            backgroundColor="rgba(255,255,255,0)"
            nodeRelSize={3}
            nodeVal={(node) => (node as ForceNode).val}
            nodeColor={(node) => (node as ForceNode).color}
            linkColor={() => "rgba(100, 116, 139, 0.28)"}
            linkWidth={0.9}
            cooldownTicks={80}
            nodeLabel={() => ""}
            onNodeHover={(node) => setHovered((node as ForceNode | null) ?? null)}
          />

          {hovered && (
            <div className="pointer-events-none absolute left-3 top-3 border border-[#0F172A] bg-white px-3 py-2 text-xs">
              <div className="font-mono font-semibold text-[#0F172A]">{hovered.id}</div>
              <div className="mt-1 font-mono text-[#475569]">
                Baseline Rank: <span className="font-semibold text-[#1D4ED8]">#{hovered.baselineRank}</span>
              </div>
              <div className="font-mono text-[#475569]">
                Robust Rank: <span className="font-semibold text-[#047857]">#{hovered.robustRank}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[#0F172A]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 bg-[#047857]" />
            Robust Top 10
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 bg-[#BE123C]" />
            Demoted (Robust Rank &gt; Baseline Rank)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 bg-[#64748B]" />
            Unchanged or Promoted (Outside Top 10)
          </span>
        </div>
      </div>
    </Panel>
  );
}
