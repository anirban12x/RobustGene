import { Callout } from "@/components/spec/Callout";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";

export default function LimitationsPage() {
  return (
    <PageFrame slug="limitations">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Callout tag="LIMITATION">
          <strong>1. Literature / Study Bias:</strong> Well-studied proteins accumulate more recorded
          interactions in public PPI databases like STRING, inflating their PageRank regardless of
          biological uniqueness.
        </Callout>
        <Callout tag="LIMITATION">
          <strong>2. Essentiality as Proxy:</strong> Null-mutant inviability in yeast (SGD) is a
          practical benchmark label, but essentiality under laboratory media is only a proxy for
          disease or functional importance.
        </Callout>
        <Callout tag="LIMITATION">
          <strong>3. Simulated vs. Real Noise:</strong> Uniform random edge removal and reweighting
          in SWI does not capture structured experimental biases (e.g., sticky proteins in AP-MS).
        </Callout>
        <Callout tag="LIMITATION">
          <strong>4. Undirected Edges:</strong> Modeling PPIs as undirected graphs discards signaling
          directionality (such as kinase-to-substrate or transcription-factor regulation).
        </Callout>
      </div>

      <Panel code="FUT 14.1" title="Planned 8th-Semester Future Work" important>
        <ul className="list-disc space-y-2 pl-5 text-sm text-[#0F172A]">
          <li>
            <strong>Full Yeast &amp; Synthetic Evaluation:</strong> Run{" "}
            <code>backend/evaluation/run_evaluation.py</code> to completion across 30 synthetic
            graphs/setting and 10 Yeast seeds, reporting paired-difference 95% CIs.
          </li>
          <li>
            <strong>Directed Regulatory Support:</strong> Extend <code>graph_builder.py</code> and{" "}
            <code>pagerank_engine.py</code> to optionally construct <code>nx.DiGraph</code> for
            signaling and transcriptional networks.
          </li>
          <li>
            <strong>Disease-Seeded Personalized PageRank:</strong> Evaluate reliability under
            non-uniform teleportation vectors seeded by curated disease gene sets.
          </li>
        </ul>
      </Panel>
    </PageFrame>
  );
}
