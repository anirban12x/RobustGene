export interface HealthResponse {
  status: string;
  version: string;
}

export interface GraphStats {
  total_nodes: number;
  total_edges: number;
  density: number;
}

export interface GraphNode {
  id: string;
}

export interface GraphLink {
  source: string;
  target: string;
  weight: number;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

export interface UploadResponse {
  status: string;
  dataset_id: string;
  filename: string;
  stats: GraphStats;
  graph_data: GraphData;
}

export interface AnalysisRequest {
  dataset_id: string;
  damping_factor: number;
  perturbation_rate: number;
  num_variants: number;
  top_k_fraction: number;
  seed: number;
}

export interface GeneResult {
  id: string;
  baseline_score: number;
  baseline_rank: number;
  stability_score: number;
  vulnerability_score: number;
  robust_score: number;
  robust_rank: number;
  top10_frequency: number;
}

export interface MetricsSummary {
  spearman_correlation: number;
  top_10_overlap_jaccard: number;
  avg_stability: number;
  avg_vulnerability: number;
}

export interface AnalysisResponse {
  status: string;
  execution_time_ms: number;
  seed_used: number;
  num_variants_used: number;
  metrics: MetricsSummary;
  genes: GeneResult[];
}
