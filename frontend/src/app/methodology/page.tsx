import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";

export default function MethodologyPage() {
  const steps = [
    {
      code: "STEP 01 · GRAPH BUILDER",
      color: "#0F172A",
      inp: "CSV stream (source, target, weight)",
      proc: "Strip IDs, default empty weight to 1.0, reject <=0/NaN/inf, drop self-loops, merge duplicates by max weight.",
      out: "Undirected nx.Graph G=(V,E,W), N >= 5, M >= 10.",
    },
    {
      code: "STEP 02 · BASELINE PAGERANK",
      color: "#1D4ED8",
      inp: "Graph G, damping d (0.85)",
      proc: "Run nx.pagerank(alpha=d, weight='weight', max_iter=1000, tol=1e-10); round to 12 decimals, tie-break by ID.",
      out: "PR(v) and baseline_rank for all v in V.",
    },
    {
      code: "STEP 03 · SWI PERTURBATION",
      color: "#B45309",
      inp: "G, K=50 (capped at 30 if M>20k), p=0.10, seed S=42",
      proc: "For k=1..K, rng(S+k) selects max(1, round(pM)) sorted edges; removes or reweights (0.5..1.5) with 50/50 probability.",
      out: "Stability(v) in [0,1] and top10_frequency(v) in [0,1].",
    },
    {
      code: "STEP 04 · APT HUB REMOVAL",
      color: "#6D28D9",
      inp: "G, baseline PR(v), top_k_fraction=0.05",
      proc: "Select min(N-1, 100, max(5, ceil(top_k*N))) hubs; remove one hub h at a time; measure shift vs PR(i)/(1-PR(h)).",
      out: "Vulnerability(v) in [0,1].",
    },
    {
      code: "STEP 05 · ROBUST SCORE",
      color: "#0F766E",
      inp: "PR(v), Stability(v), Vulnerability(v)",
      proc: "Compute PR(v) * Stability(v) * (1 - Vulnerability(v)) from unrounded values; sort with deterministic tie-breaking.",
      out: "robust_score, robust_rank, and summary metrics.",
    },
  ];

  return (
    <PageFrame slug="methodology">
      <DiagramFrame
        figNum="FIG 05"
        title="Methodology Data-Object Pipeline"
        caption="Exact input/process/output flow across the five backend algorithm modules."
      >
        <svg viewBox="0 0 920 110" className="w-full min-w-[680px]" role="img" aria-label="Methodology flowchart">
          <defs>
            <marker id="arr-m" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
            </marker>
          </defs>
          {[
            { x: 10, c: "#0F172A", t: "1. Graph", s: "nx.Graph" },
            { x: 192, c: "#1D4ED8", t: "2. Baseline", s: "PR(v)" },
            { x: 374, c: "#B45309", t: "3. SWI", s: "Stability(v)" },
            { x: 556, c: "#6D28D9", t: "4. APT", s: "Vulnerability(v)" },
            { x: 738, c: "#0F766E", t: "5. Scoring", s: "RobustScore(v)" },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="20" width="160" height="70" fill="#FFFFFF" stroke={b.c} strokeWidth="1.5" />
              <rect x={b.x} y="20" width="4" height="70" fill={b.c} />
              <text x={b.x + 14} y="48" fontFamily="monospace" fontSize="12" fontWeight="600" fill={b.c}>{b.t}</text>
              <text x={b.x + 14} y="70" fontFamily="monospace" fontSize="11" fill="#475569">{b.s}</text>
              {i < 4 && (
                <line x1={b.x + 160} y1="55" x2={b.x + 181} y2="55" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-m)" />
              )}
            </g>
          ))}
        </svg>
      </DiagramFrame>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((s) => (
          <Panel key={s.code} code={s.code} title="Input / Process / Output">
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-mono font-semibold text-[#0F172A]">INPUT: </span>
                <span className="text-[#475569]">{s.inp}</span>
              </div>
              <div>
                <span className="font-mono font-semibold text-[#0F172A]">PROCESS: </span>
                <span className="text-[#0F172A]">{s.proc}</span>
              </div>
              <div>
                <span className="font-mono font-semibold" style={{ color: s.color }}>OUTPUT: </span>
                <span className="font-mono text-[#0F172A]">{s.out}</span>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </PageFrame>
  );
}
