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

export default function ArchitecturePage() {
  return (
    <PageFrame slug="architecture">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <DiagramFrame
          figNum="FIG 06"
          title="System Architecture"
          caption="Decoupled Next.js 14 frontend, FastAPI REST layer, and pure Python algorithm core."
        >
          <svg viewBox="0 0 540 210" className="w-full min-w-[420px]" role="img" aria-label="System architecture">
            <defs>
              <marker id="arr-a" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
              </marker>
            </defs>
            <rect x="20" y="25" width="150" height="150" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <text x="32" y="50" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#1D4ED8">FRONTEND (:3000)</text>
            <text x="32" y="75" fontFamily="sans-serif" fontSize="12" fill="#0F172A">Next.js 14 + TS</text>
            <text x="32" y="95" fontFamily="sans-serif" fontSize="12" fill="#475569">Zustand + Axios</text>
            <text x="32" y="115" fontFamily="sans-serif" fontSize="12" fill="#475569">Recharts + Force2D</text>
            <text x="32" y="135" fontFamily="sans-serif" fontSize="12" fill="#475569">Stage Lock Config</text>

            <line x1="170" y1="100" x2="206" y2="100" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-a)" />

            <rect x="209" y="25" width="150" height="150" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
            <text x="221" y="50" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">API (:8000)</text>
            <text x="221" y="75" fontFamily="sans-serif" fontSize="12" fill="#0F172A">FastAPI + Uvicorn</text>
            <text x="221" y="95" fontFamily="sans-serif" fontSize="12" fill="#475569">Pydantic Schemas</text>
            <text x="221" y="115" fontFamily="sans-serif" fontSize="12" fill="#475569">Threadpool def</text>
            <text x="221" y="135" fontFamily="sans-serif" fontSize="12" fill="#475569">DatasetStore (RAM)</text>

            <line x1="359" y1="100" x2="395" y2="100" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-a)" />

            <rect x="398" y="25" width="125" height="150" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
            <text x="410" y="50" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F766E">ALGORITHMS</text>
            <text x="410" y="75" fontFamily="sans-serif" fontSize="12" fill="#0F172A">NetworkX</text>
            <text x="410" y="95" fontFamily="sans-serif" fontSize="12" fill="#475569">NumPy + SciPy</text>
            <text x="410" y="115" fontFamily="sans-serif" fontSize="12" fill="#475569">Pandas</text>
            <text x="410" y="135" fontFamily="sans-serif" fontSize="12" fill="#475569">Zero FastAPI deps</text>
          </svg>
        </DiagramFrame>

        <DiagramFrame
          figNum="FIG 07"
          title="Request Sequence Diagram"
          caption="Two-step upload and threadpool analysis sequence with deterministic seed logging."
        >
          <svg viewBox="0 0 540 210" className="w-full min-w-[420px]" role="img" aria-label="Request sequence diagram">
            <defs>
              <marker id="arr-s" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
              </marker>
            </defs>
            <text x="60" y="25" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F172A">BROWSER</text>
            <text x="270" y="25" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#1D4ED8">FASTAPI</text>
            <text x="470" y="25" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F766E">ALGO CORE</text>
            <line x1="60" y1="35" x2="60" y2="195" stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1="270" y1="35" x2="270" y2="195" stroke="#CBD5E1" strokeWidth="1.5" />
            <line x1="470" y1="35" x2="470" y2="195" stroke="#CBD5E1" strokeWidth="1.5" />

            <line x1="60" y1="60" x2="264" y2="60" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-s)" />
            <text x="165" y="54" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#0F172A">1. POST /api/upload (CSV)</text>

            <line x1="270" y1="88" x2="66" y2="88" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arr-s)" />
            <text x="165" y="82" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#1D4ED8">2. 200 dataset_id + graph_data</text>

            <line x1="60" y1="120" x2="264" y2="120" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-s)" />
            <text x="165" y="114" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#0F172A">3. POST /api/analyze (params, seed)</text>

            <line x1="270" y1="145" x2="464" y2="145" stroke="#0F766E" strokeWidth="1.5" markerEnd="url(#arr-s)" />
            <text x="370" y="139" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#0F766E">4. PR + SWI + APT (threadpool)</text>

            <line x1="270" y1="176" x2="66" y2="176" stroke="#1D4ED8" strokeWidth="1.5" markerEnd="url(#arr-s)" />
            <text x="165" y="170" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#1D4ED8">5. 200 AnalysisResponse (genes[])</text>
          </svg>
        </DiagramFrame>
      </div>

      <Panel code="ARC 09.1" title="API Endpoints & Stack Choices" rightLabel="03_API_CONTRACTS.MD" important>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Endpoint</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Contract / Purpose</TableHead>
              <TableHead className="text-right">Error Codes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="font-mono text-xs">/api/health</TableCell>
              <TableCell className="font-mono text-xs">GET</TableCell>
              <TableCell className="text-xs">Returns status &quot;ok&quot; and API version 1.0.0</TableCell>
              <TableCell className="text-right font-mono text-xs">-</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs">/api/upload</TableCell>
              <TableCell className="font-mono text-xs">POST</TableCell>
              <TableCell className="text-xs">Validates CSV (&lt;=5MB, 5-5000 nodes, 10-50000 edges), stores graph</TableCell>
              <TableCell className="text-right font-mono text-xs">400, 413</TableCell>
            </TableRow>
            <TableRow>
              <TableCell className="font-mono text-xs">/api/analyze</TableCell>
              <TableCell className="font-mono text-xs">POST</TableCell>
              <TableCell className="text-xs">Runs Baseline + SWI + APT in threadpool, returns sorted genes[]</TableCell>
              <TableCell className="text-right font-mono text-xs">404, 422, 500</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Panel>
    </PageFrame>
  );
}
