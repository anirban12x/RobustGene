"use client";

import { Play, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { FileDropzone } from "@/components/upload/FileDropzone";
import { LoadingOverlay } from "@/components/upload/LoadingOverlay";
import { useAnalysis } from "@/hooks/useAnalysis";
import { useRobustGeneStore } from "@/lib/store";

export default function UploadPage() {
  const {
    filename,
    isDemo,
    datasetId,
    stats,
    isLoading,
    parameters,
    setParameters,
  } = useRobustGeneStore();

  const {
    uploadError,
    isUploading,
    handleUploadFile,
    handleLoadDemo,
    handleRunAnalysis,
  } = useAnalysis();

  return (
    <div className="space-y-6">
      <LoadingOverlay visible={isLoading} />

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-50">
          Network Upload &amp; Perturbation Configuration
        </h1>
        <p className="text-sm text-slate-400">
          Upload your biological interaction network to measure PageRank rank stability, hub dependence, and Robust Score.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>1. Interaction Network CSV</CardTitle>
            <CardDescription>
              Undirected weighted edges with <code className="font-mono">source</code>,{" "}
              <code className="font-mono">target</code>, and{" "}
              <code className="font-mono">weight</code> columns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileDropzone
              onFileSelected={(file) => handleUploadFile(file, false)}
              onLoadDemo={handleLoadDemo}
              isUploading={isUploading}
              disabled={isLoading}
              filename={filename}
              isDemo={isDemo}
              stats={stats}
              error={uploadError}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
              2. Perturbation Parameters
            </CardTitle>
            <CardDescription>
              Deterministic execution for a fixed file, parameters, and seed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Damping factor (d)</span>
                <span className="font-mono text-emerald-400">
                  {parameters.damping_factor.toFixed(2)}
                </span>
              </div>
              <Slider
                aria-label="Damping factor"
                min={0.1}
                max={0.99}
                step={0.01}
                disabled={isLoading}
                value={[parameters.damping_factor]}
                onValueChange={([val]) => setParameters({ damping_factor: val })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Perturbation rate (p)</span>
                <span className="font-mono text-emerald-400">
                  {Math.round(parameters.perturbation_rate * 100)}%
                </span>
              </div>
              <Slider
                aria-label="Perturbation rate"
                min={0.01}
                max={0.5}
                step={0.01}
                disabled={isLoading}
                value={[parameters.perturbation_rate]}
                onValueChange={([val]) => setParameters({ perturbation_rate: val })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">SWI Variants (K)</span>
                <span className="font-mono text-emerald-400">{parameters.num_variants}</span>
              </div>
              <Slider
                aria-label="Variants K"
                min={10}
                max={200}
                step={1}
                disabled={isLoading}
                value={[parameters.num_variants]}
                onValueChange={([val]) => setParameters({ num_variants: val })}
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">Top-K hub fraction</span>
                <span className="font-mono text-emerald-400">
                  {Math.round(parameters.top_k_fraction * 100)}%
                </span>
              </div>
              <Slider
                aria-label="Top-K hub fraction"
                min={0.01}
                max={0.2}
                step={0.01}
                disabled={isLoading}
                value={[parameters.top_k_fraction]}
                onValueChange={([val]) => setParameters({ top_k_fraction: val })}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="seed-input" className="block text-xs text-slate-300">
                Random seed (0 to 2,147,483,647)
              </label>
              <Input
                id="seed-input"
                type="number"
                min={0}
                max={2147483647}
                disabled={isLoading}
                value={parameters.seed}
                onChange={(e) => {
                  const parsed = Number.parseInt(e.target.value, 10);
                  if (Number.isNaN(parsed)) {
                    setParameters({ seed: 0 });
                  } else {
                    setParameters({
                      seed: Math.max(0, Math.min(2147483647, parsed)),
                    });
                  }
                }}
              />
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={!datasetId || isLoading || isUploading}
              onClick={handleRunAnalysis}
            >
              <Play className="mr-2 h-4 w-4" />
              Run Analysis
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
