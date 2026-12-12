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

      <Callout tag="DECISION">
        <strong>Early prototype: illustrative data.</strong> Stage 1 executes the live FastAPI
        backend on either the 7-gene sample network or the 500-gene synthetic Barabasi-Albert demo
        network with read-only default parameters. Custom CSV upload, parameter sliders, and KPI
        summary cards unlock in Stage 2 (8th Mid).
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
            <dl className="space-y-2 font-mono text-xs">
              <div className="flex justify-between border-b border-[#CBD5E1] pb-1">
                <dt className="text-[#475569]">damping_factor (d)</dt>
                <dd className="font-semibold">0.85</dd>
              </div>
              <div className="flex justify-between border-b border-[#CBD5E1] pb-1">
                <dt className="text-[#475569]">perturbation_rate (p)</dt>
                <dd className="font-semibold">10%</dd>
              </div>
              <div className="flex justify-between border-b border-[#CBD5E1] pb-1">
                <dt className="text-[#475569]">num_variants (K)</dt>
                <dd className="font-semibold">50</dd>
              </div>
              <div className="flex justify-between border-b border-[#CBD5E1] pb-1">
                <dt className="text-[#475569]">top_k_fraction</dt>
                <dd className="font-semibold">5%</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#475569]">seed (S)</dt>
                <dd className="font-semibold">42</dd>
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
