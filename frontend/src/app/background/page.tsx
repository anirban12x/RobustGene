import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";

export default function BackgroundPage() {
  return (
    <PageFrame slug="background">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel code="BG 02.1" title="Genes & PPI Networks">
          <p className="max-w-[70ch] text-sm leading-relaxed text-[#475569]">
            Proteins rarely act in isolation. A protein-protein interaction (PPI) network models
            genes/proteins as nodes <code className="font-mono text-[#0F172A]">V</code> and physical or
            functional associations as weighted edges <code className="font-mono text-[#0F172A]">E</code>.
            By the centrality-lethality rule (Jeong et al., 2001), highly connected hubs are more
            likely to be essential for cell survival.
          </p>
        </Panel>
        <Panel code="BG 02.2" title="Why PageRank Over Degree">
          <p className="max-w-[70ch] text-sm leading-relaxed text-[#475569]">
            Degree centrality counts only direct neighbors. Weighted PageRank (Page et al., 1999)
            propagates importance recursively across the entire graph: a connection to a central
            protein contributes more than a connection to a peripheral leaf, while damping factor{" "}
            <code className="font-mono text-[#0F172A]">d</code> ensures convergence.
          </p>
        </Panel>
      </div>

      <DiagramFrame
        figNum="FIG 02"
        title="Three Sources of Noise in PPI Networks"
        caption="Experimental PPIs suffer from false positives, missing interactions, and hub skew that distort static rankings."
      >
        <svg viewBox="0 0 860 170" className="w-full min-w-[620px]" role="img" aria-label="PPI noise sources diagram">
          <rect x="20" y="25" width="250" height="120" fill="#FFFFFF" stroke="#BE123C" strokeWidth="1.5" />
          <rect x="20" y="25" width="4" height="120" fill="#BE123C" />
          <text x="36" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#BE123C">NOISE 01 · FALSE POSITIVES</text>
          <text x="36" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Spurious Edges</text>
          <text x="36" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">High-throughput assays (Y2H, AP-MS)</text>
          <text x="36" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">record non-physiological bindings.</text>

          <rect x="305" y="25" width="250" height="120" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <rect x="305" y="25" width="4" height="120" fill="#B45309" />
          <text x="321" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">NOISE 02 · FALSE NEGATIVES</text>
          <text x="321" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Missing Interactions</text>
          <text x="321" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">True edges remain unmeasured or</text>
          <text x="321" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">fail confidence cutoffs.</text>

          <rect x="590" y="25" width="250" height="120" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="1.5" />
          <rect x="590" y="25" width="4" height="120" fill="#6D28D9" />
          <text x="606" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#6D28D9">NOISE 03 · HUB SKEW</text>
          <text x="606" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Literature &amp; Hub Bias</text>
          <text x="606" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">Well-studied proteins attract more</text>
          <text x="606" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">edges and pull neighbors upward.</text>
        </svg>
      </DiagramFrame>

      <Callout tag="KEY IDEA">
        When a network is noisy, a single PageRank score hides whether a gene&apos;s rank is
        structurally robust or fragile to small edge changes and single-hub removals.
      </Callout>
    </PageFrame>
  );
}
