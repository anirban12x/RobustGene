"use client";

import * as React from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { runAnalysis, uploadDataset } from "@/lib/api";
import { useRobustGeneStore } from "@/lib/store";
import { useToast } from "@/components/ui/toast";

export function useAnalysis() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    datasetId,
    parameters,
    setUploadResult,
    setAnalysisResults,
    setIsLoading,
    clearDataset,
  } = useRobustGeneStore();

  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const handleUploadFile = async (file: File, isDemo = false) => {
    setUploadError(null);
    setIsUploading(true);
    try {
      const result = await uploadDataset(file);
      setUploadResult(result, file, isDemo);
      toast({
        title: isDemo ? "Demo network loaded (synthetic data)" : "Network uploaded",
        description: `${result.stats.total_nodes} genes and ${result.stats.total_edges} edges ready for analysis.`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to upload CSV.";
      setUploadError(message);
      clearDataset();
      toast({
        title: "Upload failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadDemo = async () => {
    setUploadError(null);
    setIsUploading(true);
    try {
      const res = await fetch("/demo_network.csv");
      if (!res.ok) {
        throw new Error("Could not load bundled demo_network.csv.");
      }
      const blob = await res.blob();
      const file = new File([blob], "demo_network.csv", { type: "text/csv" });
      await handleUploadFile(file, true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load demo network.";
      setUploadError(message);
      toast({
        title: "Demo load failed",
        description: message,
        variant: "destructive",
      });
      setIsUploading(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!datasetId) {
      toast({
        title: "No dataset loaded",
        description: "Upload a CSV file or load the synthetic demo network first.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const response = await runAnalysis({
        dataset_id: datasetId,
        ...parameters,
      });
      setAnalysisResults(response);
      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Analysis failed.";
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        clearDataset();
        router.push("/");
      }
      toast({
        title: "Analysis failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    uploadError,
    isUploading,
    handleUploadFile,
    handleLoadDemo,
    handleRunAnalysis,
  };
}
