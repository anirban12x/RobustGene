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

export default function ProjectPlanPage() {
  return (
    <PageFrame slug="project-plan">
      <DiagramFrame
        figNum="FIG 08"
        title="Four-Evaluation Roadmap (7th Midterm to 8th Final)"
        caption="Cumulative stage plan with Stage 1 (7th Final) active and Stages 2-3 scheduled."
      >
        <svg viewBox="0 0 900 130" className="w-full min-w-[660px]" role="img" aria-label="4 evaluation timeline">
          <defs>
            <marker id="arr-p" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
            </marker>
          </defs>
          {[
            { x: 15, st: "DONE", c: "#047857", t: "7th Sem Mid", d: "Lit, Gap, Reqs" },
            { x: 240, st: "CURRENT", c: "#1D4ED8", t: "7th Sem Final", d: "Design, Algo, Proto" },
            { x: 465, st: "PLANNED", c: "#B45309", t: "8th Sem Mid", d: "Upload, Yeast, KPIs" },
            { x: 690, st: "PLANNED", c: "#6D28D9", t: "8th Sem Final", d: "10-Seed Eval, Defense" },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="20" width="195" height="85" fill="#FFFFFF" stroke={b.c} strokeWidth="1.5" />
              <rect x={b.x} y="20" width="4" height="85" fill={b.c} />
              <text x={b.x + 14} y="44" fontFamily="monospace" fontSize="10" fontWeight="600" fill={b.c}>{b.st}</text>
              <text x={b.x + 14} y="66" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">{b.t}</text>
              <text x={b.x + 14} y="86" fontFamily="sans-serif" fontSize="11" fill="#475569">{b.d}</text>
              {i < 3 && (
                <line x1={b.x + 195} y1="62" x2={b.x + 217} y2="62" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-p)" />
              )}
            </g>
          ))}
        </svg>
      </DiagramFrame>

      <Panel code="PLAN 13.1" title="Risks & Mitigations" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Risk</TableHead>
              <TableHead>Impact</TableHead>
              <TableHead>Mitigation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="text-xs font-semibold">Large PPI runtime (&gt;100k edges)</TableCell>
              <TableCell className="text-xs">Slow 10-seed SWI execution</TableCell>
              <TableCell className="text-xs">Cap K at 30 when M &gt; 20,000; precompute deterministic APT once</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-semibold">Robust Score does not beat PageRank</TableCell>
              <TableCell className="text-xs">Overstated claims fail viva</TableCell>
              <TableCell className="text-xs">Enforce Section 5.5 claim rules; position as reliability measurement</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="text-xs font-semibold">Live demo network/server issue</TableCell>
              <TableCell className="text-xs">Broken presentation</TableCell>
              <TableCell className="text-xs">Offline-bundled fonts/CSV + Presentation Mode + BACKUP screenshots</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
