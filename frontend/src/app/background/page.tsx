import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";

export default function BackgroundPage() {
  return (
    <PageFrame slug="background">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Panel code="BG 02.1" title="What Is a Protein Interaction Network?">
          <p className="max-w-[70ch] text-sm leading-relaxed text-[#475569]">
            Think of a cell like a social network of proteins. Every <strong>gene/protein</strong>{" "}
            is a dot (node), and if two proteins physically work together, we draw a line (edge)
            between them with a confidence weight. Hub proteins that talk to dozens of partners are
            often essential for survival (the <em>centrality-lethality rule</em>, Jeong et al., 2001).
          </p>
        </Panel>
        <Panel code="BG 02.2" title="What Does PageRank Actually Do?">
          <p className="max-w-[70ch] text-sm leading-relaxed text-[#475569]">
            Counting connections alone (Degree) treats all neighbors equally.{" "}
            <strong>PageRank</strong> is smarter: a gene gets a higher score if it connects to{" "}
            <em>other important genes</em>. It works like a random walker hopping along edges (85% of
            the time) or jumping to any random gene (15% of the time).
          </p>
        </Panel>
      </div>

      <DiagramFrame
        figNum="FIG 03"
        title="Why Biological Networks Lie (3 Common Data Problems)"
        caption="Experimental protein interaction maps are never 100% clean—these three errors can push the wrong genes into the Top 10."
      >
        <svg viewBox="0 0 860 170" className="w-full min-w-[620px]" role="img" aria-label="PPI noise sources diagram">
          <rect x="20" y="25" width="250" height="120" fill="#FFFFFF" stroke="#BE123C" strokeWidth="1.5" />
          <rect x="20" y="25" width="4" height="120" fill="#BE123C" />
          <text x="36" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#BE123C">01 · FAKE LINKS</text>
          <text x="36" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">False Positives</text>
          <text x="36" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">Lab tests sometimes record accidental</text>
          <text x="36" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">protein bumps that don&apos;t happen in cells.</text>

          <rect x="305" y="25" width="250" height="120" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <rect x="305" y="25" width="4" height="120" fill="#B45309" />
          <text x="321" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">02 · MISSING LINKS</text>
          <text x="321" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">False Negatives</text>
          <text x="321" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">Real interactions get missed or filtered</text>
          <text x="321" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">out when confidence thresholds are strict.</text>

          <rect x="590" y="25" width="250" height="120" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="1.5" />
          <rect x="590" y="25" width="4" height="120" fill="#6D28D9" />
          <text x="606" y="52" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#6D28D9">03 · CELEBRITY BIAS</text>
          <text x="606" y="76" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Hub &amp; Study Skew</text>
          <text x="606" y="98" fontFamily="sans-serif" fontSize="12" fill="#475569">Famous genes (like TP53) are studied more,</text>
          <text x="606" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">pulling their neighbors up artificially.</text>
        </svg>
      </DiagramFrame>

      <Callout tag="KEY IDEA">
        <strong>The Takeaway:</strong> If your input map has 10% wrong or missing links, a gene at
        Rank #4 could drop to Rank #25 tomorrow. RobustGene tests how much each gene wobbles before
        a biologist spends months testing it in a wet lab.
      </Callout>
    </PageFrame>
  );
}
