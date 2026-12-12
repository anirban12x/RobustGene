"""Strict Pydantic schemas matching 03_API_Contracts.md."""

from __future__ import annotations

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    version: str


class GraphStats(BaseModel):
    total_nodes: int
    total_edges: int
    density: float


class GraphNode(BaseModel):
    id: str


class GraphLink(BaseModel):
    source: str
    target: str
    weight: float


class GraphData(BaseModel):
    nodes: list[GraphNode]
    links: list[GraphLink]


class UploadResponse(BaseModel):
    status: str
    dataset_id: str
    filename: str
    stats: GraphStats
    graph_data: GraphData


class AnalysisRequest(BaseModel):
    dataset_id: str
    damping_factor: float = Field(default=0.85, ge=0.1, le=0.99)
    perturbation_rate: float = Field(default=0.1, ge=0.01, le=0.5)
    num_variants: int = Field(default=50, ge=10, le=200)
    top_k_fraction: float = Field(default=0.05, ge=0.01, le=0.2)
    seed: int = Field(default=42, ge=0, le=2**31 - 1)


class GeneResult(BaseModel):
    id: str
    baseline_score: float
    baseline_rank: int
    stability_score: float
    vulnerability_score: float
    robust_score: float
    robust_rank: int
    top10_frequency: float


class MetricsSummary(BaseModel):
    spearman_correlation: float
    top_10_overlap_jaccard: float
    avg_stability: float
    avg_vulnerability: float


class AnalysisResponse(BaseModel):
    status: str
    execution_time_ms: int
    seed_used: int
    num_variants_used: int
    metrics: MetricsSummary
    genes: list[GeneResult]
