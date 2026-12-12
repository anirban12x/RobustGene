"""Generate the synthetic 500-node Barabasi-Albert demo network CSV."""

from __future__ import annotations

import csv
from pathlib import Path

import networkx as nx
import numpy as np


def generate_demo_csv(output_path: Path) -> None:
    """Create frontend/public/demo_network.csv using BA(500, 3, seed=42)."""
    graph = nx.barabasi_albert_graph(500, 3, seed=42)
    rng = np.random.default_rng(42)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with output_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(["source", "target", "weight"])
        for u, v in graph.edges():
            weight = round(float(rng.uniform(0.4, 1.0)), 6)
            writer.writerow([f"GENE{u + 1:03d}", f"GENE{v + 1:03d}", weight])


if __name__ == "__main__":
    repo_root = Path(__file__).resolve().parents[2]
    target = repo_root / "frontend" / "public" / "demo_network.csv"
    generate_demo_csv(target)
    print(f"Wrote synthetic demo network to {target}")
