"""In-memory store mapping dataset_id to NetworkX graphs."""

from __future__ import annotations

import threading
import uuid

import networkx as nx


class DatasetStore:
    """Thread-safe in-memory graph storage."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._graphs: dict[str, nx.Graph] = {}

    def save(self, graph: nx.Graph) -> str:
        dataset_id = uuid.uuid4().hex
        with self._lock:
            self._graphs[dataset_id] = graph
        return dataset_id

    def get(self, dataset_id: str) -> nx.Graph | None:
        with self._lock:
            return self._graphs.get(dataset_id)

    def clear(self) -> None:
        with self._lock:
            self._graphs.clear()


dataset_store = DatasetStore()
