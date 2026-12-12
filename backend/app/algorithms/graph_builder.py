"""Graph construction and validation from CSV interaction networks."""

from __future__ import annotations

import math
from pathlib import Path
from typing import IO

import networkx as nx
import pandas as pd

from app.core.config import MAX_EDGES, MAX_NODES, MIN_EDGES, MIN_NODES

REQUIRED_COLUMNS = ("source", "target", "weight")


class GraphValidationError(ValueError):
    """Raised when an uploaded CSV fails schema or graph size validation."""


def _parse_weight(raw: object, row_num: int) -> float:
    """Parse a weight cell; missing/empty defaults to 1.0, invalid raises GraphValidationError."""
    if raw is None or (isinstance(raw, float) and math.isnan(raw)):
        return 1.0
    if isinstance(raw, str):
        stripped = raw.strip()
        if stripped == "":
            return 1.0
        try:
            val = float(stripped)
        except ValueError as exc:
            raise GraphValidationError(
                f"Invalid weight '{raw}' at row {row_num}: must be a positive finite number."
            ) from exc
    elif isinstance(raw, (int, float)):
        val = float(raw)
    else:
        raise GraphValidationError(
            f"Invalid weight '{raw}' at row {row_num}: must be a positive finite number."
        )

    if not math.isfinite(val) or val <= 0.0:
        raise GraphValidationError(
            f"Invalid weight '{raw}' at row {row_num}: must be finite and greater than 0."
        )
    return val


def build_graph_from_csv(
    source_input: str | Path | IO[bytes] | IO[str],
    *,
    min_nodes: int = MIN_NODES,
    min_edges: int = MIN_EDGES,
    max_nodes: int = MAX_NODES,
    max_edges: int = MAX_EDGES,
) -> nx.Graph:
    """Load an undirected weighted graph from a CSV file or stream.

    Required columns: source, target, weight.
    """
    try:
        df = pd.read_csv(
            source_input,
            dtype=str,
            keep_default_na=False,
        )
    except pd.errors.EmptyDataError as exc:
        raise GraphValidationError("Invalid CSV: file is empty.") from exc
    except (pd.errors.ParserError, UnicodeDecodeError, ValueError) as exc:
        raise GraphValidationError(f"Invalid CSV: could not parse file ({exc}).") from exc

    df.columns = [str(col).strip() for col in df.columns]
    missing_cols = [col for col in REQUIRED_COLUMNS if col not in df.columns]
    if missing_cols:
        raise GraphValidationError(
            f"Invalid CSV: missing required column(s): {', '.join(missing_cols)}."
        )

    graph = nx.Graph()

    for idx, row in enumerate(df.itertuples(index=False), start=2):
        raw_src = getattr(row, "source", None)
        raw_tgt = getattr(row, "target", None)
        raw_w = getattr(row, "weight", None)

        if pd.isna(raw_src) or pd.isna(raw_tgt):
            continue

        src = str(raw_src).strip()
        tgt = str(raw_tgt).strip()
        if not src or not tgt:
            continue

        weight = _parse_weight(None if pd.isna(raw_w) else raw_w, idx)

        if src == tgt:
            continue

        if graph.has_edge(src, tgt):
            existing = graph[src][tgt]["weight"]
            if weight > existing:
                graph[src][tgt]["weight"] = weight
        else:
            graph.add_edge(src, tgt, weight=weight)

    n_nodes = graph.number_of_nodes()
    n_edges = graph.number_of_edges()

    if n_nodes < min_nodes or n_edges < min_edges:
        raise GraphValidationError(
            f"Graph too small ({n_nodes} nodes, {n_edges} edges): "
            f"requires at least {min_nodes} nodes and {min_edges} edges."
        )
    if n_nodes > max_nodes or n_edges > max_edges:
        raise GraphValidationError(
            f"Graph exceeds limits ({n_nodes} nodes, {n_edges} edges): "
            f"maximum is {max_nodes} nodes and {max_edges} edges."
        )

    return graph
