import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";

export default function ThoughtProcessPage() {
  const decisions = [
    {
      title: "1. Single-Hub Removal vs. Removing All Hubs at Once",
      problem:
        "Removing all top-K hubs simultaneously and assigning them vulnerability 1.0 would force their Robust Score to 0, pushing the most central genes to the bottom by construction.",
      fix:
        "APT removes one hub h at a time, giving every gene (including hubs when other hubs are removed) a non-trivial vulnerability score.",
    },
    {
      title: "2. No Min-Max Scaling on Vulnerability",
      problem:
        "Min-max scaling vulnerability changes to [0, 1] would always force at least one gene to 1.0 (Robust Score 0) regardless of how small its actual PageRank shift was.",
      fix:
        "Use Vulnerability(i) = min(1, mean_h change_h(i)), keeping absolute normalized shifts intact.",
    },
    {
      title: "3. Framing as Reliability Measurement, Not Superiority",
      problem:
        "Early synthetic tests on 300-node graphs showed perturbation-based variants recovered clean-truth genes comparably to plain PageRank, not clearly better.",
      fix:
        "Frame RobustGene honestly as measuring per-gene rank stability and hub dependence; superiority is an empirical question tested in Stage 3.",
    },
    {
      title: "4. Spec Reconciliation on Sample CSV (G1 Audit)",
      problem:
        "During Gate G1 pytest verification, exact NetworkX PageRank on the 7-gene Sample CSV yielded TP53 = 0.195969 (and EP300 > EGFR) instead of 0.191 in an earlier draft table.",
      fix:
        "Rather than weakening the 0.001 test tolerance, we updated 02_Algorithms.md Section 10 to the exact deterministic nx.pagerank output and logged it in BUILD_LOG.md.",
    },
  ];

  return (
    <PageFrame slug="thought-process">
      <DiagramFrame
        figNum="FIG 04"
        title="Research & Engineering Journey"
        caption="Iterative refinement from initial PageRank question through real test failures to the Stage 1 specification."
      >
        <svg viewBox="0 0 900 130" className="w-full min-w-[660px]" role="img" aria-label="Research journey diagram">
          <defs>
            <marker id="arr-tp" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
            </marker>
          </defs>
          {[
            { x: 15, t: "01 · QUESTION", s: "Is PageRank stable?" },
            { x: 195, t: "02 · EARLY TEST", s: "No clear PR win" },
            { x: 375, t: "03 · REFRAME", s: "Measure reliability" },
            { x: 555, t: "04 · MATH FIX", s: "1-by-1 APT, no min-max" },
            { x: 735, t: "05 · VERIFY", s: "22 pytest + Light UI" },
          ].map((b, i) => (
            <g key={b.t}>
              <rect x={b.x} y="25" width="150" height="75" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
              <text x={b.x + 12} y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">{b.t}</text>
              <text x={b.x + 12} y="76" fontFamily="sans-serif" fontSize="12" fill="#0F172A">{b.s}</text>
              {i < 4 && (
                <line x1={b.x + 150} y1="62" x2={b.x + 178} y2="62" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arr-tp)" />
              )}
            </g>
          ))}
        </svg>
      </DiagramFrame>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {decisions.map((d) => (
          <Panel key={d.title} code="DECISION" title={d.title}>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#BE123C]">
              Issue Identified
            </p>
            <p className="mt-1 text-sm text-[#475569]">{d.problem}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#047857]">
              Resolution
            </p>
            <p className="mt-1 text-sm text-[#0F172A]">{d.fix}</p>
          </Panel>
        ))}
      </div>

      <Callout tag="DECISION">
        Every design change above is documented in <code>docs/BUILD_LOG.md</code> and enforced in{" "}
        <code>backend/test_algo.py</code> without weakening tolerances.
      </Callout>
    </PageFrame>
  );
}
