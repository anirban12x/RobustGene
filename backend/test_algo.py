"""Algorithm unit tests for Gate G1 (independent of FastAPI)."""

from __future__ import annotations

import io
import math
from pathlib import Path

import networkx as nx
import pytest

from app.algorithms.graph_builder import GraphValidationError, build_graph_from_csv
from app.algorithms.metrics import compute_summary_metrics, held_out_retention
from app.algorithms.pagerank_engine import run_pagerank
from app.algorithms.perturbation import run_apt, run_swi
from app.algorithms.scoring import assemble_gene_results
from app.utils.helpers import effective_num_variants, rank_scores

SAMPLE_CSV = """source,target,weight
TP53,MDM2,0.99
TP53,EP300,0.95
BRCA1,TP53,0.90
EGFR,GRB2,0.97
GRB2,SOS1,0.96
EP300,BRCA1,0.80
MDM2,EP300,0.85
EGFR,TP53,0.60
SOS1,EGFR,0.70
BRCA1,MDM2,0.40
"""


def test_sample_csv_matches_reference_section_10() -> None:
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    assert graph.number_of_nodes() == 7
    assert graph.number_of_edges() == 10

    baseline = run_pagerank(graph, damping=0.85)
    ranks = rank_scores(baseline)
    vuln = run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)

    expected = {
        "TP53": (1, 0.196, 0.109),
        "EP300": (2, 0.150, 0.072),
        "EGFR": (3, 0.149, 0.140),
        "GRB2": (4, 0.133, 0.081),
        "MDM2": (5, 0.131, 0.072),
        "BRCA1": (6, 0.124, 0.060),
        "SOS1": (7, 0.117, 0.161),
    }

    for gene, (exp_rank, exp_pr, exp_vuln) in expected.items():
        assert ranks[gene] == exp_rank, f"{gene} rank mismatch"
        assert abs(baseline[gene] - exp_pr) <= 0.001, f"{gene} PR={baseline[gene]} vs {exp_pr}"
        assert abs(vuln[gene] - exp_vuln) <= 0.001, f"{gene} vuln={vuln[gene]} vs {exp_vuln}"


def test_determinism_and_seed_sensitivity() -> None:
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    stab1, freq1 = run_swi(graph, k=50, p=0.1, damping=0.85, seed=42)
    stab2, freq2 = run_swi(graph, k=50, p=0.1, damping=0.85, seed=42)
    assert stab1 == stab2
    assert freq1 == freq2

    stab3, _ = run_swi(graph, k=50, p=0.1, damping=0.85, seed=99)
    assert stab1 != stab3


def test_bounds_and_finite_values() -> None:
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    baseline = run_pagerank(graph, damping=0.85)
    stability, top10_freq = run_swi(graph, k=50, p=0.1, damping=0.85, seed=42)
    vulnerability = run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)
    results = assemble_gene_results(baseline, stability, vulnerability, top10_freq)

    for row in results:
        for key in ("baseline_score", "stability_score", "vulnerability_score", "robust_score", "top10_frequency"):
            val = row[key]
            assert math.isfinite(val), f"{key} not finite for {row['id']}"
        assert 0.0 <= row["stability_score"] <= 1.0
        assert 0.0 <= row["vulnerability_score"] <= 1.0
        assert 0.0 <= row["top10_frequency"] <= 1.0
        assert row["robust_score"] >= 0.0


def test_base_graph_unmodified_after_swi_and_apt() -> None:
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    before_nodes = sorted(graph.nodes())
    before_edges = sorted((min(u, v), max(u, v), graph[u][v]["weight"]) for u, v in graph.edges())

    baseline = run_pagerank(graph, damping=0.85)
    run_swi(graph, k=30, p=0.2, damping=0.85, seed=42)
    run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)

    after_nodes = sorted(graph.nodes())
    after_edges = sorted((min(u, v), max(u, v), graph[u][v]["weight"]) for u, v in graph.edges())
    assert before_nodes == after_nodes
    assert before_edges == after_edges


def test_hand_checked_star_graph() -> None:
    # Star graph: HUB connected to L1..L10 (11 nodes, 10 edges)
    rows = ["source,target,weight"] + [f"HUB,L{i:02d},1.0" for i in range(1, 11)]
    graph = build_graph_from_csv(io.StringIO("\n".join(rows)))
    baseline = run_pagerank(graph, damping=0.85)
    ranks = rank_scores(baseline)

    assert ranks["HUB"] == 1
    # All leaves are symmetric, so ties must break alphabetically: L01 -> 2, ..., L10 -> 11
    for i in range(1, 11):
        assert ranks[f"L{i:02d}"] == i + 1

    vuln = run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)
    assert all(0.0 <= v <= 1.0 for v in vuln.values())


def test_hand_checked_symmetric_cycle() -> None:
    # 10-node cycle: all nodes have identical PageRank = 0.1; ties broken by ID
    nodes = [f"G{i:02d}" for i in range(10)]
    rows = ["source,target,weight"]
    for i in range(10):
        rows.append(f"{nodes[i]},{nodes[(i + 1) % 10]},1.0")
    graph = build_graph_from_csv(io.StringIO("\n".join(rows)))
    baseline = run_pagerank(graph, damping=0.85)
    ranks = rank_scores(baseline)

    for g in nodes:
        assert abs(baseline[g] - 0.1) < 1e-9
    for idx, g in enumerate(sorted(nodes), start=1):
        assert ranks[g] == idx


def test_duplicate_edges_and_self_loops() -> None:
    # Build a valid 6-node, 10-edge graph with duplicates (A-B and B-A) and self-loops
    csv_text = """source,target,weight
A,B,0.3
B,A,0.9
A,A,0.99
B,B,0.50
A,C,1.0
A,D,1.0
A,E,1.0
B,C,1.0
B,D,1.0
C,D,1.0
C,E,1.0
D,E,1.0
E,F,1.0
"""
    graph = build_graph_from_csv(io.StringIO(csv_text))
    assert not graph.has_edge("A", "A")
    assert not graph.has_edge("B", "B")
    assert graph["A"]["B"]["weight"] == pytest.approx(0.9)
    assert graph.number_of_nodes() == 6
    assert graph.number_of_edges() == 10


def test_isolated_nodes_after_perturbation() -> None:
    # With p=0.5 on a sparse 10-edge graph, some nodes can become isolated during SWI
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    stability, top10_freq = run_swi(graph, k=20, p=0.5, damping=0.85, seed=7)
    assert len(stability) == 7
    assert all(0.0 <= v <= 1.0 and math.isfinite(v) for v in stability.values())
    assert all(0.0 <= v <= 1.0 and math.isfinite(v) for v in top10_freq.values())


def test_held_out_validation_and_metrics() -> None:
    graph = build_graph_from_csv(io.StringIO(SAMPLE_CSV))
    baseline = run_pagerank(graph, damping=0.85)
    stability, top10_freq = run_swi(graph, k=50, p=0.1, damping=0.85, seed=42)
    vulnerability = run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)
    results = assemble_gene_results(baseline, stability, vulnerability, top10_freq)

    b_ranks = {r["id"]: r["baseline_rank"] for r in results}
    r_ranks = {r["id"]: r["robust_rank"] for r in results}
    summary = compute_summary_metrics(b_ranks, r_ranks, stability, vulnerability)
    assert -1.0 <= summary["spearman_correlation"] <= 1.0
    assert 0.0 <= summary["top_10_overlap_jaccard"] <= 1.0

    base_ret, robust_ret = held_out_retention(graph, b_ranks, r_ranks, num_trials=50, p=0.1, damping=0.85, seed=42)
    assert 0.0 <= base_ret <= 1.0
    assert 0.0 <= robust_ret <= 1.0


def test_large_graph_variant_cap() -> None:
    assert effective_num_variants(20_000, 100) == 100
    assert effective_num_variants(20_001, 100) == 30
    assert effective_num_variants(25_000, 20) == 20


def test_invalid_csv_raises_validation_error() -> None:
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO(""))
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO("source,target\nA,B\n"))
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO("source,target,weight\nA,B,-0.5\n"))
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO("source,target,weight\nA,B,abc\n"))
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO("source,target,weight\nA,B,NaN\n"))
    with pytest.raises(GraphValidationError):
        build_graph_from_csv(io.StringIO("source,target,weight\nA,B,inf\n"))
