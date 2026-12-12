"""Shared math and ranking utilities."""

from __future__ import annotations

import numpy as np


def make_rng(seed: int) -> np.random.Generator:
    """Create an isolated NumPy random generator for a given seed."""
    return np.random.default_rng(seed)


def rank_scores(scores: dict[str, float]) -> dict[str, int]:
    """Rank genes descending by score (1 = highest), breaking ties by gene ID.

    Scores are rounded to 12 decimal places before sorting to avoid floating-point
    noise causing non-deterministic tie-breaks.
    """
    ordered = sorted(scores.keys(), key=lambda gid: (-round(scores[gid], 12), gid))
    return {gid: idx + 1 for idx, gid in enumerate(ordered)}


def effective_num_variants(num_edges: int, requested_k: int, threshold: int = 20_000, cap: int = 30) -> int:
    """Cap the number of SWI variants on large graphs."""
    if num_edges > threshold:
        return min(requested_k, cap)
    return requested_k
