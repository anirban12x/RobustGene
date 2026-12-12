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

export default function RequirementsPage() {
  const reqs = [
    ["FR01", "Drag-and-drop CSV upload (source, target, weight)", "Stage 2 (8th Mid)", "Gated (working in backend)"],
    ["FR02", "Readable feedback for missing columns/invalid data", "Stage 2 (8th Mid)", "Gated (tested in API)"],
    ["FR03", "Load bundled 500-node demo network labeled synthetic", "Stage 1 (7th Final)", "PASS"],
    ["FR04", "Deterministic results for same file, params, seed", "Stage 1 (7th Final)", "PASS"],
    ["FR05", "Force-directed network graph sized by baseline_score", "Stage 1 (7th Final)", "PASS"],
    ["FR06", "Node color rules (Green top-10, Red demoted, Grey other)", "Stage 1 (7th Final)", "PASS"],
    ["FR07", "Graph hover tooltip + color legend", "Stage 1 (7th Final)", "PASS"],
    ["FR08-10", "Baseline vs Robust scatter plot + diagonal + hover", "Stage 1 (7th Final)", "PASS"],
    ["FR11-12", "Sortable, paginated (25/page) gene table with 8 columns", "Stage 1 (7th Final)", "PASS"],
    ["FR13", "Trace dialog with unrounded calculation", "Stage 1 (7th Final)", "PASS"],
    ["NFR01", "500-node demo < 5s; 1,000-node/3,000-edge < 10s", "Stage 1 (7th Final)", "PASS (0.89s / 2.08s)"],
    ["NFR02", "Light-mode Engineering Drawing Board + legends", "Stage 1 (7th Final)", "PASS"],
    ["NFR03", "Responsive stacking on mobile screens", "Stage 1 (7th Final)", "PASS"],
    ["NFR04", "Reject < 5 nodes or < 10 edges without crash", "Stage 1 (7th Final)", "PASS"],
  ];

  return (
    <PageFrame slug="requirements">
      <Panel code="REQ 05.1" title="Functional & Non-Functional Requirements Matrix" rightLabel="01_PRD.MD" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Requirement</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reqs.map(([id, desc, stage, status]) => (
              <TableRow key={id}>
                <TableCell className="font-mono text-xs font-semibold">{id}</TableCell>
                <TableCell className="text-xs">{desc}</TableCell>
                <TableCell className="font-mono text-xs text-[#475569]">{stage}</TableCell>
                <TableCell
                  className={`text-right font-mono text-xs font-semibold ${
                    status.startsWith("PASS") ? "text-[#047857]" : "text-[#B45309]"
                  }`}
                >
                  {status}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
