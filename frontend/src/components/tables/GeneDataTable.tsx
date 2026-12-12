"use client";

import * as React from "react";
import { ArrowUpDown, Calculator, ChevronLeft, ChevronRight } from "lucide-react";
import { Panel } from "@/components/spec/Panel";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TraceDialog } from "./TraceDialog";
import type { GeneResult } from "@/lib/types";

type SortKey = keyof GeneResult;

const PAGE_SIZE = 25;

export function GeneDataTable({ genes }: { genes: GeneResult[] }) {
  const [sortKey, setSortKey] = React.useState<SortKey>("robust_rank");
  const [sortAsc, setSortAsc] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [selectedGene, setSelectedGene] = React.useState<GeneResult | null>(null);

  const sortedGenes = React.useMemo(() => {
    const copy = [...genes];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === "string" && typeof bv === "string") {
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortAsc ? Number(av) - Number(bv) : Number(bv) - Number(av);
    });
    return copy;
  }, [genes, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sortedGenes.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = sortedGenes.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === "id" || key === "baseline_rank" || key === "robust_rank");
    }
    setPage(1);
  };

  const columns: { key: SortKey; label: string; numeric?: boolean }[] = [
    { key: "id", label: "Gene ID" },
    { key: "baseline_score", label: "Baseline Score", numeric: true },
    { key: "baseline_rank", label: "Base Rank", numeric: true },
    { key: "stability_score", label: "Stability", numeric: true },
    { key: "vulnerability_score", label: "Vulnerability", numeric: true },
    { key: "robust_score", label: "Robust Score", numeric: true },
    { key: "robust_rank", label: "Robust Rank", numeric: true },
    { key: "top10_frequency", label: "Top-10 Freq", numeric: true },
  ];

  return (
    <Panel
      code="TBL 11.3"
      title="Gene Traceability Table"
      rightLabel={`SHOWING ${pageItems.length} OF ${genes.length} · 25/PAGE`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
        <span>Click any column header to sort. Numeric columns are right-aligned tabular figures.</span>
        <div className="flex items-center gap-2 font-mono">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </Button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((col) => (
              <TableHead key={col.key} className={col.numeric ? "text-right" : ""}>
                <button
                  type="button"
                  onClick={() => toggleSort(col.key)}
                  className="inline-flex items-center gap-1 hover:text-[#1D4ED8]"
                >
                  <span>{col.label}</span>
                  <ArrowUpDown className="h-3 w-3 opacity-60" />
                </button>
              </TableHead>
            ))}
            <TableHead className="text-right">Trace</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pageItems.map((gene) => (
            <TableRow key={gene.id}>
              <TableCell className="font-mono text-xs font-semibold text-[#0F172A]">
                {gene.id}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums text-[#1D4ED8]">
                {gene.baseline_score.toFixed(4)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                #{gene.baseline_rank}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums text-[#B45309]">
                {gene.stability_score.toFixed(4)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums text-[#6D28D9]">
                {gene.vulnerability_score.toFixed(4)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-semibold tabular-nums text-[#0F766E]">
                {gene.robust_score.toFixed(4)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-semibold tabular-nums">
                #{gene.robust_rank}
              </TableCell>
              <TableCell className="text-right font-mono text-xs tabular-nums">
                {(gene.top10_frequency * 100).toFixed(1)}%
              </TableCell>
              <TableCell className="text-right">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedGene(gene)}
                  className="h-7 px-2 text-xs"
                >
                  <Calculator className="mr-1 h-3 w-3" />
                  Trace
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <TraceDialog
        gene={selectedGene}
        open={selectedGene !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedGene(null);
        }}
      />
    </Panel>
  );
}
