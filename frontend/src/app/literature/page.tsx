"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { VERIFIED_PAPERS, type VerifiedPaper } from "@/data/papers";

const CATEGORIES: Array<"All" | VerifiedPaper["category"]> = [
  "All",
  "Centrality & Propagation",
  "Noise & Robustness",
  "Essentiality & Datasets",
];

export default function LiteraturePage() {
  const [category, setCategory] = React.useState<"All" | VerifiedPaper["category"]>("All");
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_PAPERS.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q) ||
        String(p.year).includes(q)
      );
    });
  }, [category, query]);

  return (
    <PageFrame slug="literature">
      <DiagramFrame
        figNum="FIG 03"
        title="Verified Literature Timeline (1999-2023)"
        caption="Chronological evolution from PageRank & scale-free networks to biological propagation and deep-learning essentiality."
      >
        <svg viewBox="0 0 920 120" className="w-full min-w-[680px]" role="img" aria-label="Literature timeline">
          <line x1="40" y1="60" x2="880" y2="60" stroke="#0F172A" strokeWidth="1.5" />
          {[
            { x: 60, y: "1999", label: "PageRank / BA" },
            { x: 175, y: "2000-03", label: "Attack / Sampling" },
            { x: 310, y: "2005-08", label: "GeneRank / RWR" },
            { x: 460, y: "2011-12", label: "LeaderRank / PeC" },
            { x: 615, y: "2017-20", label: "Propagation / Survey" },
            { x: 785, y: "2023", label: "STRING v12 / DeepCellEss" },
          ].map((pt) => (
            <g key={pt.y}>
              <rect x={pt.x - 4} y={56} width="8" height="8" fill="#1D4ED8" />
              <text x={pt.x} y={40} textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F172A">
                {pt.y}
              </text>
              <text x={pt.x} y={84} textAnchor="middle" fontFamily="sans-serif" fontSize="11" fill="#475569">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </DiagramFrame>

      <Panel code="LIT 03.1" title="Opened & Verified Papers" rightLabel={`${filtered.length} / ${VERIFIED_PAPERS.length} SHOWN`} important>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1 border border-[#CBD5E1] bg-[#F1F5F9] p-0.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 font-mono text-xs ${
                  category === cat
                    ? "bg-[#0F172A] font-semibold text-white"
                    : "text-[#0F172A] hover:bg-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="w-full sm:w-64">
            <Input
              aria-label="Filter papers"
              placeholder="Filter by author, year, method..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Year</TableHead>
              <TableHead>Paper &amp; Venue</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Strength</TableHead>
              <TableHead>Limitation</TableHead>
              <TableHead className="text-right">Source</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((paper) => (
              <TableRow key={paper.id} className="h-auto">
                <TableCell className="font-mono text-xs font-semibold tabular-nums">
                  {paper.year}
                </TableCell>
                <TableCell className="min-w-[210px] py-2">
                  <div className="text-xs font-semibold text-[#0F172A]">{paper.title}</div>
                  <div className="text-[11px] text-[#475569]">
                    {paper.authors} · {paper.venue}
                  </div>
                </TableCell>
                <TableCell className="min-w-[140px] text-xs text-[#0F172A]">{paper.method}</TableCell>
                <TableCell className="min-w-[120px] text-xs text-[#475569]">{paper.data}</TableCell>
                <TableCell className="min-w-[150px] text-xs text-[#047857]">{paper.strength}</TableCell>
                <TableCell className="min-w-[150px] text-xs text-[#BE123C]">{paper.limitation}</TableCell>
                <TableCell className="text-right">
                  <a
                    href={paper.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs text-[#1D4ED8] underline"
                  >
                    DOI/URL <ExternalLink className="h-3 w-3" />
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
