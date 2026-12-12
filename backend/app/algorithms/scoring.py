"""Robust Score computation and gene ranking assembly."""

from __future__ import annotations

from typing import TypedDict

from app.utils.helpers import rank_scores


class GeneScoreRecord(TypedDict):
    id: str
    baseline_score: float
    baseline_rank: int
    stability_score: float
    vulnerability_score: float
    robust_score: float
    robust_rank: int
    top10_frequency: float


def compute_robust_scores(
    baseline: dict[str, float],
    stability: dict[str, float],
    vulnerability: dict[str, float],
) -> dict[str, float]:
    """Compute RobustScore(v) = PR(v) * Stability(v) * (1 - Vulnerability(v))."""
    return {
        gene: float(baseline[gene] * stability[gene] * (1.0 - vulnerability[gene]))
        for gene in baseline
    }


def assemble_gene_results(
    baseline: dict[str, float],
    stability: dict[str, float],
    vulnerability: dict[str, float],
    top10_frequency: dict[str, float],
) -> list[GeneScoreRecord]:
    """Compute robust scores, rank both baseline and robust scores, and sort by robust_rank."""
    robust_scores = compute_robust_scores(baseline, stability, vulnerability)
    baseline_ranks = rank_scores(baseline)
    robust_ranks = rank_scores(robust_scores)

    ordered_genes = sorted(robust_ranks.keys(), key=lambda g: robust_ranks[g])
    return [
        GeneScoreRecord(
            id=gene,
            baseline_score=float(baseline[gene]),
            baseline_rank=int(baseline_ranks[gene]),
            stability_score=float(stability[gene]),
            vulnerability_score=float(vulnerability[gene]),
            robust_score=float(robust_scores[gene]),
            robust_rank=int(robust_ranks[gene]),
            top10_frequency=float(top10_frequency[gene]),
        )
        for gene in ordered_genes
    ]
