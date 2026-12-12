"""Weighted PageRank computation with deterministic tie-breaking."""

from __future__ import annotations

import networkx as nx

from app.core.config import PAGERANK_MAX_ITER, PAGERANK_TOL


class PageRankConvergenceError(RuntimeError):
    """Raised when PageRank power iteration fails to converge."""


def run_pagerank(graph: nx.Graph, damping: float = 0.85) -> dict[str, float]:
    """Compute weighted PageRank scores for an undirected graph."""
    if graph.number_of_nodes() == 0:
        return {}

    try:
        scores = nx.pagerank(
            graph,
            alpha=damping,
            weight="weight",
            max_iter=PAGERANK_MAX_ITER,
            tol=PAGERANK_TOL,
        )
    except nx.PowerIterationFailedConvergence as exc:
        raise PageRankConvergenceError(
            f"PageRank failed to converge within {PAGERANK_MAX_ITER} iterations."
        ) from exc

    return {str(node): float(score) for node, score in scores.items()}
