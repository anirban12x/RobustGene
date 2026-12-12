"""FastAPI endpoints for RobustGene."""

from __future__ import annotations

import io
import logging
import time

import networkx as nx
from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.algorithms.graph_builder import GraphValidationError, build_graph_from_csv
from app.algorithms.metrics import compute_summary_metrics
from app.algorithms.pagerank_engine import PageRankConvergenceError, run_pagerank
from app.algorithms.perturbation import run_apt, run_swi
from app.algorithms.scoring import assemble_gene_results
from app.api.schemas import (
    AnalysisRequest,
    AnalysisResponse,
    GeneResult,
    GraphData,
    GraphLink,
    GraphNode,
    GraphStats,
    HealthResponse,
    MetricsSummary,
    UploadResponse,
)
from app.core.config import (
    API_VERSION,
    LARGE_GRAPH_EDGE_THRESHOLD,
    LARGE_GRAPH_MAX_VARIANTS,
    MAX_FILE_SIZE_BYTES,
)
from app.core.dataset_store import dataset_store
from app.utils.helpers import effective_num_variants

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    """Return service health and API version."""
    return HealthResponse(status="ok", version=API_VERSION)


@router.post("/upload", response_model=UploadResponse)
def upload_dataset(file: UploadFile = File(...)) -> UploadResponse:
    """Validate and store an uploaded CSV network."""
    raw_bytes = file.file.read(MAX_FILE_SIZE_BYTES + 1)
    if len(raw_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail="File exceeds the 5 MB upload limit.",
        )

    try:
        graph = build_graph_from_csv(io.BytesIO(raw_bytes))
    except GraphValidationError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        ) from exc

    dataset_id = dataset_store.save(graph)
    nodes = [GraphNode(id=str(node)) for node in sorted(graph.nodes())]
    links = [
        GraphLink(source=str(u), target=str(v), weight=float(data["weight"]))
        for u, v, data in sorted(
            graph.edges(data=True),
            key=lambda e: (min(str(e[0]), str(e[1])), max(str(e[0]), str(e[1]))),
        )
    ]

    stats = GraphStats(
        total_nodes=graph.number_of_nodes(),
        total_edges=graph.number_of_edges(),
        density=round(float(nx.density(graph)), 6),
    )

    return UploadResponse(
        status="success",
        dataset_id=dataset_id,
        filename=file.filename or "network.csv",
        stats=stats,
        graph_data=GraphData(nodes=nodes, links=links),
    )


@router.post("/analyze", response_model=AnalysisResponse)
def analyze_dataset(request: AnalysisRequest) -> AnalysisResponse:
    """Run baseline PageRank, SWI, APT, and Robust Score on a stored dataset."""
    graph = dataset_store.get(request.dataset_id)
    if graph is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Unknown dataset_id. Please upload your dataset again.",
        )

    start_time = time.perf_counter()
    logger.info(
        "Starting analysis dataset_id=%s seed=%d damping=%.2f p=%.2f k=%d top_k=%.2f",
        request.dataset_id,
        request.seed,
        request.damping_factor,
        request.perturbation_rate,
        request.num_variants,
        request.top_k_fraction,
    )

    num_edges = graph.number_of_edges()
    num_variants_used = effective_num_variants(
        num_edges,
        request.num_variants,
        threshold=LARGE_GRAPH_EDGE_THRESHOLD,
        cap=LARGE_GRAPH_MAX_VARIANTS,
    )
    if num_variants_used < request.num_variants:
        logger.info(
            "Graph has %d edges (> %d); capping num_variants from %d to %d.",
            num_edges,
            LARGE_GRAPH_EDGE_THRESHOLD,
            request.num_variants,
            num_variants_used,
        )

    try:
        baseline = run_pagerank(graph, damping=request.damping_factor)
        stability, top10_frequency = run_swi(
            graph,
            k=num_variants_used,
            p=request.perturbation_rate,
            damping=request.damping_factor,
            seed=request.seed,
        )
        vulnerability = run_apt(
            graph,
            baseline=baseline,
            top_k_fraction=request.top_k_fraction,
            damping=request.damping_factor,
        )
    except PageRankConvergenceError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(exc),
        ) from exc

    gene_records = assemble_gene_results(baseline, stability, vulnerability, top10_frequency)
    baseline_ranks = {g["id"]: g["baseline_rank"] for g in gene_records}
    robust_ranks = {g["id"]: g["robust_rank"] for g in gene_records}
    metrics_dict = compute_summary_metrics(baseline_ranks, robust_ranks, stability, vulnerability)

    elapsed_ms = max(1, int(round((time.perf_counter() - start_time) * 1000)))

    return AnalysisResponse(
        status="success",
        execution_time_ms=elapsed_ms,
        seed_used=request.seed,
        num_variants_used=num_variants_used,
        metrics=MetricsSummary(**metrics_dict),
        genes=[GeneResult(**record) for record in gene_records],
    )
