import { ExternalLink } from "lucide-react";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import { VERIFIED_PAPERS } from "@/data/papers";

export default function ReferencesPage() {
  return (
    <PageFrame slug="references">
      <Panel code="REF 16.1" title="Verified Academic Bibliography (15 Papers)" important>
        <ol className="list-decimal space-y-2.5 pl-5 text-xs leading-relaxed text-[#0F172A]">
          {VERIFIED_PAPERS.map((p) => (
            <li key={p.id}>
              <span>
                {p.authors} ({p.year}). <strong>{p.title}</strong>. <em>{p.venue}</em>.{" "}
              </span>
              <a
                href={p.link}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[#1D4ED8] underline"
              >
                {p.link} <ExternalLink className="h-3 w-3" />
              </a>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel code="REF 16.2" title="Verified Public Datasets (Stage 2 / 3)">
        <ul className="space-y-2 text-xs text-[#0F172A]">
          <li>
            <strong>STRING v12.0 (S. cerevisiae, taxon 4932):</strong>{" "}
            <code className="font-mono">
              https://stringdb-downloads.org/download/protein.links.v12.0/4932.protein.links.v12.0.txt.gz
            </code>{" "}
            (Licence: CC BY 4.0; threshold &gt;= 700; 5,791 nodes, 104,188 edges).
          </li>
          <li>
            <strong>SGD Phenotype Data (null / inviable ORFs):</strong>{" "}
            <code className="font-mono">
              https://downloads.yeastgenome.org/curation/literature/phenotype_data.tab
            </code>{" "}
            (Licence: CC BY 4.0; 1,237 essential ORFs, 1,188 matched in STRING).
          </li>
        </ul>
      </Panel>
    </PageFrame>
  );
}
