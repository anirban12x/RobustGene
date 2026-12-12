import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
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

export default function OverviewPage() {
  return (
    <PageFrame slug="overview">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Callout tag="OBJECTIVE">
          Quantify how reliable PageRank-based gene prioritization is when a biological interaction
          network contains missing edges, false positives, or dominant hubs.
        </Callout>
        <Callout tag="KEY IDEA">
          Instead of trusting a single static PageRank score, perturb edges stochastically (SWI) and
          remove one hub at a time (APT) to expose per-gene rank stability and hub dependence.
        </Callout>
      </div>

      <Panel code="SEC 01.1" title="Problem & Contribution" important>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="text-[22px] font-semibold text-[#0F172A]">Why PageRank Alone Is Insufficient</h2>
            <p className="max-w-[70ch] text-[#475569]">
              Protein-protein interaction (PPI) networks are incomplete and noisy. Standard PageRank
              computes a single deterministic score from the observed graph, giving no indication
              whether a top-ranked gene remains stable under 10% edge noise or collapses when one
              major hub is removed.
            </p>
          </div>
          <div className="space-y-3 text-sm leading-relaxed text-[#0F172A]">
            <h2 className="text-[22px] font-semibold text-[#0F172A]">Honest Contribution</h2>
            <p className="max-w-[70ch] text-[#475569]">
              Early synthetic tests on 300-node scale-free graphs showed perturbation variants
              recover clean-truth genes comparably to PageRank, not clearly better. RobustGene&apos;s
              contribution is <strong>reproducible per-gene reliability measurement</strong>;
              comparative performance on real Yeast PPI data is scheduled for the 8th semester.
            </p>
          </div>
        </div>
      </Panel>

      <DiagramFrame
        figNum="FIG 01"
        title="RobustGene End-to-End Pipeline"
        caption="Four-stage deterministic pipeline: Graph validation -> Baseline PageRank -> SWI & APT perturbations -> Robust Score."
      >
        <svg viewBox="0 0 920 190" className="w-full min-w-[680px]" role="img" aria-label="RobustGene pipeline flowchart">
          <defs>
            <marker id="arrow-dark" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
            </marker>
          </defs>

          {/* Box 1 */}
          <rect x="16" y="45" width="175" height="90" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="16" y="45" width="4" height="90" fill="#0F172A" />
          <text x="30" y="72" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#475569">01 · INPUT CSV</text>
          <text x="30" y="95" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Graph Builder</text>
          <text x="30" y="116" fontFamily="monospace" fontSize="11" fill="#475569">G = (V, E, W)</text>

          <line x1="191" y1="90" x2="232" y2="90" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          {/* Box 2 */}
          <rect x="235" y="45" width="185" height="90" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
          <rect x="235" y="45" width="4" height="90" fill="#1D4ED8" />
          <text x="249" y="72" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#1D4ED8">02 · BASELINE</text>
          <text x="249" y="95" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Weighted PageRank</text>
          <text x="249" y="116" fontFamily="monospace" fontSize="11" fill="#475569">PR(v), d = 0.85</text>

          {/* Split arrows */}
          <polyline points="420,90 448,90 448,46 476,46" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />
          <polyline points="420,90 448,90 448,134 476,134" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          {/* Box 3A: SWI */}
          <rect x="479" y="12" width="205" height="68" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <rect x="479" y="12" width="4" height="68" fill="#B45309" />
          <text x="492" y="34" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">03A · SWI (K TRIALS)</text>
          <text x="492" y="54" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Stability(v) &amp; Top-10 Freq</text>
          <text x="492" y="70" fontFamily="monospace" fontSize="10" fill="#475569">seed S + k, p = 10%</text>

          {/* Box 3B: APT */}
          <rect x="479" y="100" width="205" height="68" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="1.5" />
          <rect x="479" y="100" width="4" height="68" fill="#6D28D9" />
          <text x="492" y="122" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#6D28D9">03B · APT (1-BY-1 HUBS)</text>
          <text x="492" y="142" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Vulnerability(v)</text>
          <text x="492" y="158" fontFamily="monospace" fontSize="10" fill="#475569">top_k_fraction = 5%</text>

          {/* Merge arrows */}
          <polyline points="684,46 708,46 708,90 726,90" fill="none" stroke="#0F172A" strokeWidth="1.5" />
          <polyline points="684,134 708,134 708,90 726,90" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          {/* Box 4: Robust Score */}
          <rect x="729" y="45" width="175" height="90" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
          <rect x="729" y="45" width="4" height="90" fill="#0F766E" />
          <text x="742" y="72" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F766E">04 · SCORING</text>
          <text x="742" y="95" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Robust Score</text>
          <text x="742" y="116" fontFamily="monospace" fontSize="11" fill="#475569">PR * Stab * (1-Vuln)</text>
        </svg>
      </DiagramFrame>

      <Panel code="SEC 01.2" title="Project Team & Supervision" rightLabel="GROUP 14 · TECHNO MAIN SALT LAKE">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Member / Role</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>University Roll / Affiliation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#475569]">PROJECT GUIDE</TableCell>
              <TableCell className="font-semibold">Dr. Tapan Chowdhury</TableCell>
              <TableCell className="font-mono text-xs">Dept. of CSE, Techno Main Salt Lake</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#475569]">MEMBER 01</TableCell>
              <TableCell>Angan Nath</TableCell>
              <TableCell className="font-mono text-xs">13000123011</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#475569]">MEMBER 02</TableCell>
              <TableCell>Anirban Bandyopadhyay</TableCell>
              <TableCell className="font-mono text-xs">13000123012</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#475569]">MEMBER 03</TableCell>
              <TableCell>Anwesha Bhattacharya</TableCell>
              <TableCell className="font-mono text-xs">13000123020</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs text-[#475569]">MEMBER 04</TableCell>
              <TableCell>Priyobrata Mondal</TableCell>
              <TableCell className="font-mono text-xs">13000123062</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
