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

export default function ResearchGapPage() {
  const matrix = [
    ["Degree Centrality", "Local neighbors only", "No", "No", "No", "Static point score"],
    ["PageRank (1999)", "Global random walk", "No", "No", "No", "No reliability diagnostic"],
    ["GeneRank / RWR (2005/08)", "Global walk + priors", "No", "No", "Requires seeds/expr", "Assumes clean topology"],
    ["LeaderRank (2011)", "Ground-node walk", "Implicit", "No", "No", "No per-gene uncertainty"],
    ["PeC (2012) / DeepCellEss (2023)", "Clustering + omics / DL", "No", "No", "Requires multi-omics", "Cannot audit PPI alone"],
    ["RobustGene (Ours)", "PageRank + SWI + APT", "Yes (SWI)", "Yes (APT)", "PPI CSV only", "Traceable reliability"],
  ];

  return (
    <PageFrame slug="research-gap">
      <Panel code="GAP 04.1" title="Comparison Matrix: Existing Work vs. RobustGene" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Method</TableHead>
              <TableHead>Mechanism</TableHead>
              <TableHead>Noise Stability</TableHead>
              <TableHead>Hub Dependence</TableHead>
              <TableHead>Extra Data Needed</TableHead>
              <TableHead>Key Gap / Output</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {matrix.map(([m, mech, stab, hub, extra, gap]) => {
              const isOurs = m.startsWith("RobustGene");
              return (
                <TableRow key={m} className={isOurs ? "bg-[#F1F5F9] font-semibold" : ""}>
                  <TableCell className="font-mono text-xs">{m}</TableCell>
                  <TableCell className="text-xs">{mech}</TableCell>
                  <TableCell className="font-mono text-xs">{stab}</TableCell>
                  <TableCell className="font-mono text-xs">{hub}</TableCell>
                  <TableCell className="text-xs">{extra}</TableCell>
                  <TableCell className="text-xs">{gap}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Panel>

      <Callout tag="RESEARCH GAP">
        To the extent supported by the 15 opened papers, topology-only prioritization methods report a
        single deterministic ranking without per-gene stability under edge perturbations or sensitivity
        to single-hub removal, while multi-omics methods require external expression or sequence data.
        RobustGene addresses this gap by computing deterministic SWI stability, top-10 frequency, and
        APT hub vulnerability from the PPI network alone.
      </Callout>
    </PageFrame>
  );
}
