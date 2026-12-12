"use client";

import * as React from "react";
import { Database, Play } from "lucide-react";
import { MetricCards } from "@/components/charts/MetricCards";
import { ScatterPlot } from "@/components/charts/ScatterPlot";
import { NetworkGraph } from "@/components/graph/NetworkGraph";
import { Callout } from "@/components/spec/Callout";
import { PageFrame } from "@/components/spec/PageFrame";
import { Panel } from "@/components/spec/Panel";
import { GeneDataTable } from "@/components/tables/GeneDataTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/components/ui/toast";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { LoadingOverlay } from "@/components/upload/LoadingOverlay";
import { runAnalysis, uploadDataset } from "@/lib/api";
import { isFeatureUnlocked } from "@/lib/stages";
import { useRobustGeneStore } from "@/lib/store";

const SAMPLE_7_CSV = `source,target,weight
TP53,MDM2,0.99
TP53,EP300,0.95
BRCA1,TP53,0.90
EGFR,GRB2,0.97
GRB2,SOS1,0.96
EP300,BRCA1,0.80
MDM2,EP300,0.85
EGFR,TP53,0.60
SOS1,EGFR,0.70
BRCA1,MDM2,0.40
`;

export default function PrototypePage() {
  const { toast } = useToast();
  const {
    filename,
    isDemo,
    datasetId,
    stats,
    graphData,
    analysisResults,
    isLoading,
    parameters,
    unlockedStage,
    setUploadResult,
    setAnalysisResults,
    setIsLoading,
    setParameters,
  } = useRobustGeneStore();

  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  const allowCustomUpload = isFeatureUnlocked("customUpload", unlockedStage);
  const allowSliders = isFeatureUnlocked("parameterSliders", unlockedStage);
  const allowKpis = isFeatureUnlocked("kpiCards", unlockedStage);

  const runWithFile = async (file: File, demoFlag: boolean) => {
    setUploadError(null);
    setIsUploading(true);
    try {
      const up = await uploadDataset(file);
      setUploadResult(up, file, demoFlag);
      setIsUploading(false);
      setIsLoading(true);
      const res = await runAnalysis(
        {
          dataset_id: up.dataset_id,
          ...(allowSliders
            ? parameters
            : {
                damping_factor: 0.85,
                perturbation_rate: 0.1,
                num_variants: 50,
                top_k_fraction: 0.05,
                seed: 42,
              }),
        },
        up.graph_data,
      );
      setAnalysisResults(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Prototype run failed.";
      setUploadError(msg);
      toast({ title: "Error", description: msg, variant: "destructive" });
    } finally {
      setIsUploading(false);
      setIsLoading(false);
    }
  };

  const handleRunSample7 = async () => {
    const file = new File([SAMPLE_7_CSV], "sample_7_genes.csv", { type: "text/csv" });
    await runWithFile(file, true);
  };

  const handleRunDemo500 = async () => {
    setIsUploading(true);
    try {
      const resp = await fetch("/demo_network.csv");
      if (!resp.ok) throw new Error("Could not load bundled demo_network.csv");
      const blob = await resp.blob();
      const file = new File([blob], "demo_network.csv", { type: "text/csv" });
      await runWithFile(file, true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load demo CSV.";
      setUploadError(msg);
      setIsUploading(false);
    }
  };

  return (
    <PageFrame slug="prototype">
      <LoadingOverlay visible={isLoading} />

      <Callout tag="KEY IDEA">
        <strong>Try RobustGene Live (Illustrative Data):</strong> Pick either the{" "}
        <strong>7-gene example</strong> (instant, easy to trace by hand) or the{" "}
        <strong>500-gene synthetic demo</strong>. RobustGene scores every gene, shakes 10% of
        edges 50 times, and knocks out top hubs 1-by-1 to show you which top genes are truly
        reliable.{" "}
        <span className="text-[#475569]">
          (Custom CSV uploads and parameter sliders unlock via the Settings gear icon in the top bar.)
        </span>
      </Callout>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel
          code="PROTO 11.1"
          title="Select Illustrative Dataset"
          rightLabel={allowCustomUpload ? "STAGE 2+ UNLOCKED" : "STAGE 1 · ILLUSTRATIVE"}
          className="lg:col-span-2"
          important
        >
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="default"
                onClick={handleRunSample7}
                disabled={isUploading || isLoading}
              >
                <Play className="mr-2 h-3.5 w-3.5" />
                Run Sample Network (7 genes)
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleRunDemo500}
                disabled={isUploading || isLoading}
              >
                <Database className="mr-2 h-3.5 w-3.5" />
                Run Synthetic Demo (500 genes)
              </Button>
            </div>

            {allowCustomUpload && (
              <div className="border-t border-[#CBD5E1] pt-4">
                <FileDropzone
                  onFileSelected={(f) => runWithFile(f, false)}
                  onLoadDemo={handleRunDemo500}
                  isUploading={isUploading}
                  disabled={isLoading}
                  filename={filename}
                  isDemo={isDemo}
                  stats={stats}
                  error={uploadError}
                />
              </div>
            )}

            {stats && filename && (
              <div className="border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-2 font-mono text-xs text-[#0F172A]">
                ACTIVE DATASET: <strong>{filename}</strong> · {stats.total_nodes} nodes ·{" "}
                {stats.total_edges} edges · density {stats.density.toFixed(3)} ·{" "}
                <span className="text-[#B45309]">SYNTHETIC / ILLUSTRATIVE DATA</span>
              </div>
            )}

            {uploadError && !allowCustomUpload && (
              <div role="alert" className="border border-[#BE123C] border-l-4 bg-white p-3 text-xs text-[#BE123C]">
                {uploadError}
              </div>
            )}
          </div>
        </Panel>

        <Panel
          code="PROTO 11.2"
          title="Parameters"
          rightLabel={allowSliders ? "TUNABLE" : "READ-ONLY DEFAULTS"}
        >
          {!allowSliders ? (
            <dl className="space-y-2.5 text-xs">
              <div className="border-b border-[#CBD5E1] pb-1.5">
                <div className="flex justify-between font-mono">
                  <dt className="text-[#1D4ED8] font-semibold">damping_factor (d)</dt>
                  <dd className="font-semibold">0.85</dd>
                </div>
                <dd className="mt-0.5 text-[11px] text-[#475569]">85% chance random walker follows an edge</dd>
              </div>
              <div className="border-b border-[#CBD5E1] pb-1.5">
                <div className="flex justify-between font-mono">
                  <dt className="text-[#B45309] font-semibold">perturbation_rate (p)</dt>
                  <dd className="font-semibold">10%</dd>
                </div>
                <dd className="mt-0.5 text-[11px] text-[#475569]">Share of edges shaken in each SWI trial</dd>
              </div>
              <div className="border-b border-[#CBD5E1] pb-1.5">
                <div className="flex justify-between font-mono">
                  <dt className="text-[#B45309] font-semibold">num_variants (K)</dt>
                  <dd className="font-semibold">50</dd>
                </div>
                <dd className="mt-0.5 text-[11px] text-[#475569]">Number of random noisy networks tested</dd>
              </div>
              <div className="border-b border-[#CBD5E1] pb-1.5">
                <div className="flex justify-between font-mono">
                  <dt className="text-[#6D28D9] font-semibold">top_k_fraction</dt>
                  <dd className="font-semibold">5%</dd>
                </div>
                <dd className="mt-0.5 text-[11px] text-[#475569]">Top hubs knocked out 1-by-1 in APT</dd>
              </div>
              <div>
                <div className="flex justify-between font-mono">
                  <dt className="text-[#0F172A] font-semibold">seed (S)</dt>
                  <dd className="font-semibold">42</dd>
                </div>
                <dd className="mt-0.5 text-[11px] text-[#475569]">Fixed seed = 100% repeatable results</dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span>damping_factor</span>
                  <span>{parameters.damping_factor.toFixed(2)}</span>
                </div>
                <Slider
                  min={0.1}
                  max={0.99}
                  step={0.01}
                  value={[parameters.damping_factor]}
                  onValueChange={([v]) => setParameters({ damping_factor: v })}
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span>perturbation_rate</span>
                  <span>{Math.round(parameters.perturbation_rate * 100)}%</span>
                </div>
                <Slider
                  min={0.01}
                  max={0.5}
                  step={0.01}
                  value={[parameters.perturbation_rate]}
                  onValueChange={([v]) => setParameters({ perturbation_rate: v })}
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-xs">
                  <span>num_variants (K)</span>
                  <span>{parameters.num_variants}</span>
                </div>
                <Slider
                  min={10}
                  max={200}
                  step={1}
                  value={[parameters.num_variants]}
                  onValueChange={([v]) => setParameters({ num_variants: v })}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="stage2-seed" className="font-mono text-xs">
                  seed (S)
                </label>
                <Input
                  id="stage2-seed"
                  type="number"
                  value={parameters.seed}
                  onChange={(e) => setParameters({ seed: Number(e.target.value) || 0 })}
                />
              </div>
              {datasetId && (
                <Button
                  type="button"
                  className="w-full"
                  disabled={isLoading}
                  onClick={async () => {
                    setIsLoading(true);
                    try {
                      const res = await runAnalysis(
                        { dataset_id: datasetId, ...parameters },
                        graphData,
                      );
                      setAnalysisResults(res);
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                >
                  Re-run with Custom Parameters
                </Button>
              )}
            </div>
          )}
        </Panel>
      </div>

      {analysisResults && graphData && (
        <div className="space-y-6">
          {/* Plain-English Result Decoder */}
          <Panel
            code="GUIDE"
            title="What Do These Results Mean? (Plain-English Summary)"
            rightLabel={`COMPLETED IN ${analysisResults.execution_time_ms} MS`}
            important
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2 text-xs leading-relaxed text-[#0F172A]">
                <p>
                  <strong>Top Trustworthy Gene:</strong>{" "}
                  <span className="font-mono font-semibold text-[#047857]">
                    {analysisResults.genes[0]?.id}
                  </span>{" "}
                  ranked <strong>#1</strong> with{" "}
                  <span className="font-mono text-[#B45309]">
                    {(analysisResults.genes[0]?.stability_score * 100).toFixed(1)}% stability
                  </span>{" "}
                  and only{" "}
                  <span className="font-mono text-[#6D28D9]">
                    {(analysisResults.genes[0]?.vulnerability_score * 100).toFixed(1)}% hub vulnerability
                  </span>
                  .
                </p>
                <p>
                  <strong>How much did rankings change?</strong>{" "}
                  {analysisResults.genes.filter((g) => g.robust_rank > g.baseline_rank).length} genes
                  were <span className="font-semibold text-[#BE123C]">demoted</span> (wobbled under
                  noise or leaned on hubs) and{" "}
                  {analysisResults.genes.filter((g) => g.robust_rank < g.baseline_rank).length}{" "}
                  genes moved up. Overall Top-10 overlap is{" "}
                  <span className="font-mono font-semibold">
                    {(analysisResults.metrics.top_10_overlap_jaccard * 100).toFixed(1)}%
                  </span>
                  .
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="border border-[#CBD5E1] border-l-4 border-l-[#1D4ED8] bg-[#F8FAFC] p-2">
                  <div className="font-mono font-semibold text-[#1D4ED8]">BASELINE SCORE</div>
                  <div className="text-[#475569]">Raw PageRank popularity</div>
                </div>
                <div className="border border-[#CBD5E1] border-l-4 border-l-[#B45309] bg-[#F8FAFC] p-2">
                  <div className="font-mono font-semibold text-[#B45309]">STABILITY (0-1)</div>
                  <div className="text-[#475569]">1.0 = rank barely moved</div>
                </div>
                <div className="border border-[#CBD5E1] border-l-4 border-l-[#6D28D9] bg-[#F8FAFC] p-2">
                  <div className="font-mono font-semibold text-[#6D28D9]">VULNERABILITY (0-1)</div>
                  <div className="text-[#475569]">0.0 = independent of hubs</div>
                </div>
                <div className="border border-[#CBD5E1] border-l-4 border-l-[#0F766E] bg-[#F8FAFC] p-2">
                  <div className="font-mono font-semibold text-[#0F766E]">ROBUST SCORE</div>
                  <div className="text-[#475569]">Click Trace on any row!</div>
                </div>
              </div>
            </div>
          </Panel>

          {allowKpis && (
            <MetricCards
              metrics={analysisResults.metrics}
              executionTimeMs={analysisResults.execution_time_ms}
            />
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <NetworkGraph graphData={graphData} genes={analysisResults.genes} />
            <ScatterPlot genes={analysisResults.genes} />
          </div>

          <GeneDataTable genes={analysisResults.genes} />
        </div>
      )}
    </PageFrame>
  );
}
