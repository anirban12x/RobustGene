export type StageLevel = 1 | 2 | 3;

export type FeatureKey =
  | "prototypeStage1"
  | "customUpload"
  | "parameterSliders"
  | "kpiCards"
  | "realDataset"
  | "fullEvaluation";

export interface StageMetadata {
  stage: StageLevel;
  label: string;
  semesterLabel: string;
  summary: string;
  plannedItems: string[];
}

function parseUnlockedStage(): StageLevel {
  const raw = process.env.NEXT_PUBLIC_UNLOCKED_STAGE ?? "1";
  if (raw === "2") return 2;
  if (raw === "3") return 3;
  return 1;
}

export const UNLOCKED_STAGE: StageLevel = parseUnlockedStage();

export const STAGES: Record<StageLevel, StageMetadata> = {
  1: {
    stage: 1,
    label: "7th Final",
    semesterLabel: "7th Semester Final (Current)",
    summary:
      "Research, methodology, architecture, algorithms, and deterministic Stage 1 prototype on sample and synthetic demo networks.",
    plannedItems: [
      "15-paper verified literature review & research gap",
      "Mathematical specification (PageRank, SWI, APT, Robust Score)",
      "Stage 1 Prototype on 7-gene sample and 500-gene synthetic demo networks",
      "Trace dialog with unrounded score verification",
    ],
  },
  2: {
    stage: 2,
    label: "8th Mid",
    semesterLabel: "8th Semester Midterm",
    summary: "Scheduled for this evaluation: custom data, parameter tuning, and initial real-data runs.",
    plannedItems: [
      "Custom CSV upload and schema validation UI (FR01, FR02)",
      "Interactive parameter sliders (damping, perturbation rate, K, top-k, seed)",
      "KPI summary cards (Spearman, Top-10 Jaccard, Avg Stability, Execution Time)",
      "Real Yeast PPI dataset (STRING v12.0 >= 700 + SGD essential ORFs) initial runs",
    ],
  },
  3: {
    stage: 3,
    label: "8th Final",
    semesterLabel: "8th Semester Final",
    summary: "Scheduled for this evaluation: full multi-seed experiments, ablations, and final conclusions.",
    plannedItems: [
      "30-graph synthetic noise benchmark (remove, add, both at 10%, 20%, 30%)",
      "10-seed Yeast PPI comparison against Degree, PageRank, and ablations with 95% CIs",
      "Top-gene reliability predictiveness (AUROC of stability & top-10 frequency)",
      "Final comparative report, limitations, and live defense",
    ],
  },
};

export const FEATURE_MIN_STAGE: Record<FeatureKey, StageLevel> = {
  prototypeStage1: 1,
  customUpload: 2,
  parameterSliders: 2,
  kpiCards: 2,
  realDataset: 2,
  fullEvaluation: 3,
};

export function isStageUnlocked(stage: StageLevel, currentUnlocked: StageLevel = UNLOCKED_STAGE): boolean {
  return currentUnlocked >= stage;
}

export function isFeatureUnlocked(
  feature: FeatureKey,
  currentUnlocked: StageLevel = UNLOCKED_STAGE,
): boolean {
  return currentUnlocked >= FEATURE_MIN_STAGE[feature];
}
