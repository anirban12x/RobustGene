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

export default function ModelsPage() {
  const models = [
    ["Weighted Degree", "Sum of incident edge weights", "Fast O(V+E), stable", "Ignores global topology", "Stage 3 baseline"],
    ["Weighted PageRank", "Global random walk (d=0.85)", "Captures multi-hop importance", "Static point score", "Used (Baseline)"],
    ["LeaderRank", "Ground-node random walk", "No damping parameter", "Less standard in PPI tooling", "Studied, not used"],
    ["SWI Perturbation", "K seeded edge removals/reweights", "Measures rank stability", "Uniform noise assumption", "Used (Stability)"],
    ["APT Hub Removal", "Single-hub knockouts", "Measures hub dependence", "O(h) PageRank calls", "Used (Vulnerability)"],
    ["Robust Score", "PR * Stability * (1 - Vuln)", "Combines importance + reliability", "Heuristic; not proven superior", "Used (Output)"],
    ["Mean PageRank", "Average PR over K SWI runs", "Smooths edge noise directly", "No explicit vulnerability term", "Stage 3 ablation"],
    ["DeepCellEss (DL)", "Attention neural network", "High accuracy with omics", "Needs supervised training data", "Not used (out of scope)"],
  ];

  return (
    <PageFrame slug="models">
      <Panel code="MOD 07.1" title="Models Examined & Selection Rationale" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Model</TableHead>
              <TableHead>How It Works</TableHead>
              <TableHead>Strength</TableHead>
              <TableHead>Weakness</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {models.map(([name, how, str, weak, status]) => (
              <TableRow key={name}>
                <TableCell className="font-mono text-xs font-semibold">{name}</TableCell>
                <TableCell className="text-xs">{how}</TableCell>
                <TableCell className="text-xs text-[#047857]">{str}</TableCell>
                <TableCell className="text-xs text-[#BE123C]">{weak}</TableCell>
                <TableCell className="text-right font-mono text-xs font-semibold">{status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
