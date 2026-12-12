import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Callout } from "@/components/spec/Callout";
import { DiagramFrame } from "@/components/spec/DiagramFrame";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import { Button } from "@/components/ui/button";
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
      {/* Catchy Plain-English Banner */}
      <div className="border-2 border-[#0F172A] bg-[#F8FAFC] p-5">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
          THE 30-SECOND PITCH · WHY ROBUSTGENE EXISTS
        </div>
        <h2 className="mt-1.5 text-xl font-semibold text-[#0F172A]">
          &ldquo;Your gene ranking says TP53 is #1. But what if 10% of your lab data is wrong?&rdquo;
        </h2>
        <p className="mt-2 max-w-[75ch] text-sm leading-relaxed text-[#475569]">
          Biologists use Google&apos;s <strong>PageRank</strong> algorithm to find the most important
          genes in protein interaction networks. The catch? Real lab data is messy—edges are
          missing, fake links sneak in, and a few &ldquo;celebrity&rdquo; hubs dominate everything.{" "}
          <strong>RobustGene</strong> stress-tests every gene by shaking the network and knocking
          out hubs one by one, giving you a simple <strong>trustworthiness report</strong> for each
          gene.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/prototype">
            <Button variant="default" size="sm">
              Try Live Prototype <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
          <Link href="/algorithms">
            <Button variant="outline" size="sm">
              See Step-by-Step Math
            </Button>
          </Link>
        </div>
      </div>

      {/* 3-Box Visual Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Callout tag="OBJECTIVE">
          <strong>1. Baseline Popularity (PageRank):</strong> Score every gene by how connected it is
          to other important genes.
        </Callout>
        <Callout tag="DECISION">
          <strong>2. Shake Test (SWI):</strong> Randomly drop or tweak 10% of edges 50 times to see
          whose rank stays steady.
        </Callout>
        <Callout tag="KEY IDEA">
          <strong>3. Knockout Test (APT):</strong> Remove one top hub at a time to see which genes
          collapse without their VIP friend.
        </Callout>
      </div>

      {/* Picture: Sturdy Gene vs Fragile Gene */}
      <DiagramFrame
        figNum="FIG 01"
        title="The Big Picture: Sturdy Gene vs. Fragile Gene"
        caption="RobustGene separates genes that stay strong under network noise (Green) from genes that depend on a single fragile link or hub (Red)."
      >
        <svg viewBox="0 0 900 220" className="w-full min-w-[660px]" role="img" aria-label="Sturdy vs Fragile gene visual">
          {/* Left: Sturdy Gene */}
          <rect x="20" y="20" width="400" height="180" fill="#FFFFFF" stroke="#047857" strokeWidth="1.5" />
          <rect x="20" y="20" width="6" height="180" fill="#047857" />
          <text x="40" y="46" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#047857">
            STURDY GENE (HIGH ROBUST SCORE)
          </text>
          <circle cx="135" cy="118" r="24" fill="#047857" />
          <text x="135" y="122" textAnchor="middle" fontFamily="monospace" fontSize="12" fontWeight="600" fill="#FFFFFF">TP53</text>
          <circle cx="70" cy="80" r="10" fill="#CBD5E1" stroke="#0F172A" />
          <circle cx="70" cy="155" r="10" fill="#CBD5E1" stroke="#0F172A" />
          <circle cx="200" cy="80" r="10" fill="#CBD5E1" stroke="#0F172A" />
          <circle cx="200" cy="155" r="10" fill="#CBD5E1" stroke="#0F172A" />
          <line x1="80" y1="84" x2="114" y2="106" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="80" y1="150" x2="114" y2="128" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="190" y1="84" x2="156" y2="106" stroke="#0F172A" strokeWidth="1.5" />
          <line x1="190" y1="150" x2="156" y2="128" stroke="#0F172A" strokeWidth="1.5" />
          <text x="235" y="96" fontFamily="sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Multiple strong paths</text>
          <text x="235" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">• Keeps Rank #1 under noise</text>
          <text x="235" y="136" fontFamily="sans-serif" fontSize="12" fill="#475569">• High Stability (~0.97)</text>
          <text x="235" y="156" fontFamily="sans-serif" fontSize="12" fill="#475569">• Low Hub Dependence (0.11)</text>

          {/* Right: Fragile Gene */}
          <rect x="470" y="20" width="410" height="180" fill="#FFFFFF" stroke="#BE123C" strokeWidth="1.5" />
          <rect x="470" y="20" width="6" height="180" fill="#BE123C" />
          <text x="490" y="46" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#BE123C">
            FRAGILE / HUB-DEPENDENT GENE (DEMOTED)
          </text>
          <circle cx="545" cy="118" r="24" fill="#1D4ED8" />
          <text x="545" y="122" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">HUB</text>
          <circle cx="640" cy="118" r="18" fill="#BE123C" />
          <text x="640" y="122" textAnchor="middle" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#FFFFFF">GENE</text>
          <line x1="569" y1="118" x2="622" y2="118" stroke="#BE123C" strokeWidth="2" strokeDasharray="4 3" />
          <text x="680" y="96" fontFamily="sans-serif" fontSize="12" fontWeight="600" fill="#0F172A">Leans on one VIP hub</text>
          <text x="680" y="116" fontFamily="sans-serif" fontSize="12" fill="#475569">• Rank drops if edge breaks</text>
          <text x="680" y="136" fontFamily="sans-serif" fontSize="12" fill="#475569">• Lower Stability</text>
          <text x="680" y="156" fontFamily="sans-serif" fontSize="12" fill="#475569">• High Vulnerability penalty</text>
        </svg>
      </DiagramFrame>

      {/* Pipeline Flowchart */}
      <DiagramFrame
        figNum="FIG 02"
        title="How RobustGene Works (4-Step Pipeline)"
        caption="Every run is 100% deterministic for a fixed seed (S = 42) and never alters your original input graph."
      >
        <svg viewBox="0 0 920 175" className="w-full min-w-[680px]" role="img" aria-label="RobustGene 4-step pipeline">
          <defs>
            <marker id="arrow-dark" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#0F172A" />
            </marker>
          </defs>
          <rect x="16" y="40" width="175" height="90" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
          <rect x="16" y="40" width="4" height="90" fill="#0F172A" />
          <text x="30" y="65" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#475569">01 · INPUT CSV</text>
          <text x="30" y="88" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Clean Network</text>
          <text x="30" y="108" fontFamily="sans-serif" fontSize="11" fill="#475569">Gene pairs + weights</text>

          <line x1="191" y1="85" x2="232" y2="85" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          <rect x="235" y="40" width="185" height="90" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="1.5" />
          <rect x="235" y="40" width="4" height="90" fill="#1D4ED8" />
          <text x="249" y="65" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#1D4ED8">02 · POPULARITY</text>
          <text x="249" y="88" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Baseline PageRank</text>
          <text x="249" y="108" fontFamily="monospace" fontSize="11" fill="#475569">PR(v), d = 0.85</text>

          <polyline points="420,85 448,85 448,43 476,43" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />
          <polyline points="420,85 448,85 448,127 476,127" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          <rect x="479" y="10" width="205" height="66" fill="#FFFFFF" stroke="#B45309" strokeWidth="1.5" />
          <rect x="479" y="10" width="4" height="66" fill="#B45309" />
          <text x="492" y="31" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#B45309">03A · SHAKE TEST (SWI)</text>
          <text x="492" y="51" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Stability &amp; Top-10 Freq</text>

          <rect x="479" y="94" width="205" height="66" fill="#FFFFFF" stroke="#6D28D9" strokeWidth="1.5" />
          <rect x="479" y="94" width="4" height="66" fill="#6D28D9" />
          <text x="492" y="115" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#6D28D9">03B · KNOCKOUT TEST (APT)</text>
          <text x="492" y="135" fontFamily="sans-serif" fontSize="13" fontWeight="600" fill="#0F172A">Hub Vulnerability</text>

          <polyline points="684,43 708,43 708,85 726,85" fill="none" stroke="#0F172A" strokeWidth="1.5" />
          <polyline points="684,127 708,127 708,85 726,85" fill="none" stroke="#0F172A" strokeWidth="1.5" markerEnd="url(#arrow-dark)" />

          <rect x="729" y="40" width="175" height="90" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
          <rect x="729" y="40" width="4" height="90" fill="#0F766E" />
          <text x="742" y="65" fontFamily="monospace" fontSize="11" fontWeight="600" fill="#0F766E">04 · TRUST SCORE</text>
          <text x="742" y="88" fontFamily="sans-serif" fontSize="14" fontWeight="600" fill="#0F172A">Robust Score</text>
          <text x="742" y="108" fontFamily="monospace" fontSize="11" fill="#475569">PR * Stab * (1-Vuln)</text>
        </svg>
      </DiagramFrame>

      {/* Honest Disclaimer */}
      <Callout tag="LIMITATION">
        <strong>Honest Science:</strong> Early tests on 300-node synthetic networks showed Robust
        Score finds true genes about as well as plain PageRank—not magically better. Its real
        value is <strong>transparency</strong>: telling you which top genes are rock-solid and
        which ones wobble.
      </Callout>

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
