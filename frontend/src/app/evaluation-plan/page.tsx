import { Callout } from "@/components/spec/Callout";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function EvaluationPlanPage() {
  return (
    <PageFrame slug="evaluation-plan">
      <Callout tag="OBJECTIVE">
        Stage 2/3 evaluation tests whether Robust Score or its components improve top-gene
        recovery or reliability prediction over plain PageRank on synthetic and real Yeast PPI
        networks—never assuming superiority in advance.
      </Callout>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel code="EVAL 12.1" title="Planned Datasets" rightLabel="STAGE 2 & 3">
          <ul className="space-y-2 text-xs leading-relaxed text-[#0F172A]">
            <li>
              <strong>1. Synthetic Scale-Free (Known Truth):</strong> Barabasi-Albert (N=300, m=3)
              clean graphs; truth is clean-graph PageRank top set. Noisy copies have 10%, 20%, and
              30% edges removed, added, or both (30 graphs per setting).
            </li>
            <li>
              <strong>2. Real Yeast PPI (Downloaded &amp; Verified):</strong> STRING v12.0 (taxon
              4932, combined_score &gt;= 700, CC BY 4.0) with <strong>5,791 nodes</strong> and{" "}
              <strong>104,188 edges</strong>, paired with SGD <code>phenotype_data.tab</code>{" "}
              (null/inviable ORFs: 1,237 essential, <strong>1,188 matched</strong>, 49 unmatched).
            </li>
          </ul>
        </Panel>

        <Panel code="EVAL 12.2" title="Methods & Metrics Compared" rightLabel="6 METHODS · 10+ SEEDS">
          <ul className="space-y-2 text-xs leading-relaxed text-[#0F172A]">
            <li>
              <strong>Methods (Ablation):</strong> Degree, PageRank, PR x Stability, PR x (1 -
              Vulnerability), full Robust Score, Mean PageRank over K SWI graphs.
            </li>
            <li>
              <strong>Metrics:</strong> Precision@10, Precision@50, Precision@100, Average Precision,
              held-out top-10 retention (02 Section 7.2), and AUROC of stability/top-10 frequency
              predicting true/essential top genes.
            </li>
          </ul>
        </Panel>
      </div>

      <Panel code="EVAL 12.3" title="Strict Claim Rules (Section 5.5)" rightLabel="95% PAIRED-DIFF CI" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>95% CI of (Method - PageRank)</TableHead>
              <TableHead>Allowed Wording in Final Report</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#047857]">Entire interval &gt; 0 on real data</TableCell>
              <TableCell className="text-xs">&quot;Improved [metric] on [dataset]&quot;</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#B45309]">Interval includes 0</TableCell>
              <TableCell className="text-xs">&quot;Performed comparably; adds per-gene reliability information&quot;</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#BE123C]">Entire interval &lt; 0</TableCell>
              <TableCell className="text-xs">&quot;Did not improve ranking&quot;; analyze why</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
