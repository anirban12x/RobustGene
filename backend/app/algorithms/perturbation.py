"""Stochastic (SWI) and targeted hub-removal (APT) perturbations."""

from __future__ import annotations

import math

import networkx as nx
import numpy as np

from app.algorithms.pagerank_engine import run_pagerank
from app.utils.helpers import make_rng, rank_scores


def run_swi_with_mean_pr(
    graph: nx.Graph,
    k: int,
    p: float,
    damping: float,
    seed: int,
) -> tuple[dict[str, float], dict[str, float], dict[str, float]]:
    """Run SWI perturbation and also return mean PageRank across the K variants."""
    nodes = sorted(str(n) for n in graph.nodes())
    total_nodes = len(nodes)
    if total_nodes == 0:
        return {}, {}, {}

    sorted_edges = sorted((min(str(u), str(v)), max(str(u), str(v))) for u, v in graph.edges())
    total_edges = len(sorted_edges)
    num_select = min(total_edges, max(1, round(p * total_edges))) if total_edges > 0 else 0
    top_n = min(10, total_nodes)

    rank_matrix = np.empty((k, total_nodes), dtype=np.float64)
    pr_matrix = np.empty((k, total_nodes), dtype=np.float64)

    for variant_idx in range(1, k + 1):
        rng = make_rng(seed + variant_idx)
        g_k = graph.copy()

        if num_select > 0:
            chosen_indices = rng.choice(total_edges, size=num_select, replace=False)
            for edge_idx in chosen_indices:
                u, v = sorted_edges[int(edge_idx)]
                if rng.random() < 0.5:
                    g_k.remove_edge(u, v)
                else:
                    factor = float(rng.uniform(0.5, 1.5))
                    g_k[u][v]["weight"] = float(g_k[u][v]["weight"]) * factor

        pr_k = run_pagerank(g_k, damping=damping)
        ranks_k = rank_scores(pr_k)
        rank_matrix[variant_idx - 1, :] = [ranks_k[node] for node in nodes]
        pr_matrix[variant_idx - 1, :] = [pr_k[node] for node in nodes]

    stds = np.std(rank_matrix, axis=0, ddof=0)
    stabilities = np.clip(1.0 - stds / float(total_nodes), 0.0, 1.0)
    top10_freqs = np.mean(rank_matrix <= top_n, axis=0)
    mean_prs = np.mean(pr_matrix, axis=0)

    stability = {node: float(stabilities[i]) for i, node in enumerate(nodes)}
    top10_frequency = {node: float(top10_freqs[i]) for i, node in enumerate(nodes)}
    mean_pr = {node: float(mean_prs[i]) for i, node in enumerate(nodes)}
    return stability, top10_frequency, mean_pr


def run_swi(
    graph: nx.Graph,
    k: int,
    p: float,
    damping: float,
    seed: int,
) -> tuple[dict[str, float], dict[str, float]]:
    """Run Stochastic Weight & Interaction (SWI) perturbation.

    Returns (stability, top10_frequency) dictionaries keyed by gene ID.
    Does not mutate the input graph.
    """
    stability, top10_frequency, _ = run_swi_with_mean_pr(graph, k, p, damping, seed)
    return stability, top10_frequency


def run_apt(
    graph: nx.Graph,
    baseline: dict[str, float],
    top_k_fraction: float,
    damping: float,
) -> dict[str, float]:
    """Run Attack on Perturbed Targets (APT) single-hub removal.

    Returns vulnerability dictionary keyed by gene ID.
    Does not mutate the input graph.
    """
    nodes = sorted(str(n) for n in graph.nodes())
    total_nodes = len(nodes)
    if total_nodes <= 1:
        return {node: 0.0 for node in nodes}

    num_hubs = min(total_nodes - 1, 100, max(5, math.ceil(top_k_fraction * total_nodes)))
    baseline_ranks = rank_scores(baseline)
    hubs = sorted(baseline_ranks.keys(), key=lambda g: baseline_ranks[g])[:num_hubs]

    changes_by_gene: dict[str, list[float]] = {node: [] for node in nodes}

    for hub in hubs:
        g_h = graph.copy()
        g_h.remove_node(hub)
        pr_h = run_pagerank(g_h, damping=damping)

        denom = 1.0 - baseline[hub]
        for gene in nodes:
            if gene == hub:
                continue
            expected = baseline[gene] / denom if denom > 0.0 else 0.0
            if expected > 0.0:
                change = abs(pr_h[gene] - expected) / expected
            else:
                change = 0.0
            changes_by_gene[gene].append(change)

    vulnerability: dict[str, float] = {}
    for gene in nodes:
        vals = changes_by_gene[gene]
        if not vals:
            vulnerability[gene] = 0.0
        else:
            vulnerability[gene] = min(1.0, float(np.mean(vals)))
    return vulnerability
