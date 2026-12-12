"use client";

import * as React from "react";
import { ArrowUpDown, ChevronLeft, ChevronRight, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

  const columns: { key: SortKey; label: string }[] = [
    { key: "id", label: "Gene ID" },
    { key: "baseline_score", label: "Baseline Score" },
    { key: "baseline_rank", label: "Baseline Rank" },
    { key: "stability_score", label: "Stability" },
    { key: "vulnerability_score", label: "Vulnerability" },
    { key: "robust_score", label: "Robust Score" },
    { key: "robust_rank", label: "Robust Rank" },
    { key: "top10_frequency", label: "Top-10 Frequency" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Gene Traceability Table</CardTitle>
          <CardDescription>
            Showing {pageItems.length} of {genes.length} genes (25 per page). Click any column to sort.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <span>
            Page {currentPage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.key}>
                  <button
                    type="button"
                    onClick={() => toggleSort(col.key)}
                    className="inline-flex items-center gap-1 hover:text-slate-100"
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
                <TableCell className="font-mono font-medium text-slate-100">
                  {gene.id}
                </TableCell>
                <TableCell className="tabular-nums">{gene.baseline_score.toFixed(4)}</TableCell>
                <TableCell className="tabular-nums">#{gene.baseline_rank}</TableCell>
                <TableCell className="tabular-nums text-emerald-400">
                  {gene.stability_score.toFixed(4)}
                </TableCell>
                <TableCell className="tabular-nums text-rose-400">
                  {gene.vulnerability_score.toFixed(4)}
                </TableCell>
                <TableCell className="tabular-nums font-medium text-slate-100">
                  {gene.robust_score.toFixed(4)}
                </TableCell>
                <TableCell className="tabular-nums font-semibold text-emerald-400">
                  #{gene.robust_rank}
                </TableCell>
                <TableCell className="tabular-nums">
                  {(gene.top10_frequency * 100).toFixed(1)}%
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedGene(gene)}
                  >
                    <Calculator className="mr-1.5 h-3.5 w-3.5" />
                    Trace
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <TraceDialog
        gene={selectedGene}
        open={selectedGene !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedGene(null);
        }}
      />
    </Card>
  );
}
