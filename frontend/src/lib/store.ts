import { create } from "zustand";
import { UNLOCKED_STAGE, type StageLevel } from "./stages";
import type {
  AnalysisRequest,
  AnalysisResponse,
  GraphData,
  GraphStats,
  UploadResponse,
} from "./types";

export type AnalysisParameters = Omit<AnalysisRequest, "dataset_id">;

const DEFAULT_PARAMETERS: AnalysisParameters = {
  damping_factor: 0.85,
  perturbation_rate: 0.1,
  num_variants: 50,
  top_k_fraction: 0.05,
  seed: 42,
};

interface RobustGeneState {
  file: File | null;
  filename: string | null;
  isDemo: boolean;
  datasetId: string | null;
  stats: GraphStats | null;
  graphData: GraphData | null;
  analysisResults: AnalysisResponse | null;
  isLoading: boolean;
  parameters: AnalysisParameters;
  unlockedStage: StageLevel;
  setFile: (file: File | null) => void;
  setUploadResult: (data: UploadResponse, file: File, isDemo: boolean) => void;
  setAnalysisResults: (results: AnalysisResponse | null) => void;
  setIsLoading: (loading: boolean) => void;
  setParameters: (partial: Partial<AnalysisParameters>) => void;
  setUnlockedStage: (stage: StageLevel) => void;
  clearDataset: () => void;
}

export const useRobustGeneStore = create<RobustGeneState>((set) => ({
  file: null,
  filename: null,
  isDemo: false,
  datasetId: null,
  stats: null,
  graphData: null,
  analysisResults: null,
  isLoading: false,
  parameters: DEFAULT_PARAMETERS,
  unlockedStage: UNLOCKED_STAGE,
  setFile: (file) => set({ file }),
  setUploadResult: (data, file, isDemo) =>
    set({
      file,
      filename: data.filename,
      isDemo,
      datasetId: data.dataset_id,
      stats: data.stats,
      graphData: data.graph_data,
      analysisResults: null,
    }),
  setAnalysisResults: (analysisResults) => set({ analysisResults }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setParameters: (partial) =>
    set((state) => ({
      parameters: { ...state.parameters, ...partial },
    })),
  setUnlockedStage: (unlockedStage) => set({ unlockedStage }),
  clearDataset: () =>
    set({
      file: null,
      filename: null,
      isDemo: false,
      datasetId: null,
      stats: null,
      graphData: null,
      analysisResults: null,
    }),
}));
