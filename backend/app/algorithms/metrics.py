"""Evaluation metrics and held-out perturbation resilience check."""

from __future__ import annotations

import networkx as nx
import numpy as np
from scipy.stats import spearmanr

from app.algorithms.pagerank_engine import run_pagerank
from app.utils.helpers import make_rng, rank_scores


def compute_summary_metrics(
    baseline_ranks: dict[str, int],
    robust_ranks: dict[str, int],
    stability: dict[str, float],
    vulnerability: dict[str, float],
) -> dict[str, float]:
    """Compute agreement and summary metrics between baseline and robust rankings."""
    genes = sorted(baseline_ranks.keys())
    n_genes = len(genes)
    if n_genes == 0:
        return {
            "spearman_correlation": 0.0,
            "top_10_overlap_jaccard": 0.0,
            "avg_stability": 0.0,
            "avg_vulnerability": 0.0,
        }

    b_vec = [baseline_ranks[g] for g in genes]
    r_vec = [robust_ranks[g] for g in genes]
    corr = float(spearmanr(b_vec, r_vec).statistic)

    top_n = min(10, n_genes)
    base_top = {g for g in genes if baseline_ranks[g] <= top_n}
    robust_top = {g for g in genes if robust_ranks[g] <= top_n}
    union = base_top | robust_top
    jaccard = len(base_top & robust_top) / len(union) if union else 0.0

    return {
        "spearman_correlation": corr,
        "top_10_overlap_jaccard": float(jaccard),
        "avg_stability": float(np.mean([stability[g] for g in genes])),
        "avg_vulnerability": float(np.mean([vulnerability[g] for g in genes])),
    }


def held_out_retention(
    graph: nx.Graph,
    baseline_ranks: dict[str, int],
    robust_ranks: dict[str, int],
    *,
    num_trials: int = 50,
    p: float = 0.1,
    damping: float = 0.85,
    seed: int = 42,
) -> tuple[float, float]:
    """Evaluate top-n retention on held-out noisy graphs (02_Algorithms.md Section 7.2).

    Uses seeds S + 10000 + k for k = 1 .. num_trials.
    Returns (mean_baseline_retention, mean_robust_retention).
    """
    n_nodes = graph.number_of_nodes()
    top_n = min(10, n_nodes)
    base_top = {g for g, r in baseline_ranks.items() if r <= top_n}
    robust_top = {g for g, r in robust_ranks.items() if r <= top_n}

    sorted_edges = sorted((min(str(u), str(v)), max(str(u), str(v))) for u, v in graph.edges())
    total_edges = len(sorted_edges)
    num_select = min(total_edges, max(1, round(p * total_edges))) if total_edges > 0 else 0

    base_retentions: list[float] = []
    robust_retentions: list[float] = []

    for k in range(1, num_trials + 1):
        rng = make_rng(seed + 10000 + k)
        g_k = graph.copy()
        if num_select > 0:
            chosen = rng.choice(total_edges, size=num_select, replace=False)
            for idx in chosen:
                u, v = sorted_edges[int(idx)]
                if rng.random() < 0.5:
                    g_k.remove_edge(u, v)
                else:
                    g_k[u][v]["weight"] = float(g_k[u][v]["weight"]) * float(rng.uniform(0.5, 1.5))

        pr_k = run_pagerank(g_k, damping=damping)
        ranks_k = rank_scores(pr_k)
        noisy_top = {g for g, r in ranks_k.items() if r <= top_n}

        base_retentions.append(len(base_top & noisy_top) / float(top_n))
        robust_retentions.append(len(robust_top & noisy_top) / float(top_n))

    return float(np.mean(base_retentions)), float(np.mean(robust_retentions))
