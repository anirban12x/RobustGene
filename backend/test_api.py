"""API integration tests for Gate G2 (03_API_Contracts.md)."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.core.config import MAX_FILE_SIZE_BYTES
from app.core.dataset_store import dataset_store
from app.main import app
from test_algo import SAMPLE_CSV

client = TestClient(app)


@pytest.fixture(autouse=True)
def clear_store() -> None:
    dataset_store.clear()


def test_health_endpoint() -> None:
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok", "version": "1.0.0"}


def test_upload_and_analyze_valid_csv() -> None:
    upload_resp = client.post(
        "/api/upload",
        files={"file": ("sample.csv", SAMPLE_CSV.encode("utf-8"), "text/csv")},
    )
    assert upload_resp.status_code == 200
    up_data = upload_resp.json()
    assert up_data["status"] == "success"
    assert isinstance(up_data["dataset_id"], str) and len(up_data["dataset_id"]) == 32
    assert up_data["filename"] == "sample.csv"
    assert up_data["stats"]["total_nodes"] == 7
    assert up_data["stats"]["total_edges"] == 10
    assert 0.0 < up_data["stats"]["density"] <= 1.0
    assert len(up_data["graph_data"]["nodes"]) == 7
    assert len(up_data["graph_data"]["links"]) == 10

    analyze_resp = client.post(
        "/api/analyze",
        json={
            "dataset_id": up_data["dataset_id"],
            "damping_factor": 0.85,
            "perturbation_rate": 0.1,
            "num_variants": 50,
            "top_k_fraction": 0.05,
            "seed": 42,
        },
    )
    assert analyze_resp.status_code == 200
    an_data = analyze_resp.json()
    assert an_data["status"] == "success"
    assert isinstance(an_data["execution_time_ms"], int) and an_data["execution_time_ms"] >= 1
    assert an_data["seed_used"] == 42
    assert an_data["num_variants_used"] == 50

    metrics = an_data["metrics"]
    assert set(metrics.keys()) == {
        "spearman_correlation",
        "top_10_overlap_jaccard",
        "avg_stability",
        "avg_vulnerability",
    }

    genes = an_data["genes"]
    assert len(genes) == 7
    assert [g["robust_rank"] for g in genes] == list(range(1, 8))
    expected_fields = {
        "id",
        "baseline_score",
        "baseline_rank",
        "stability_score",
        "vulnerability_score",
        "robust_score",
        "robust_rank",
        "top10_frequency",
    }
    assert set(genes[0].keys()) == expected_fields


@pytest.mark.parametrize(
    "bad_csv",
    [
        "",
        "source,target\nA,B\n",
        "source,target,weight\nA,B,-1.0\n",
        "source,target,weight\nA,B,not_a_number\n",
        "source,target,weight\nA,B,1.0\nB,C,1.0\nC,D,1.0\nD,E,1.0\n",
    ],
)
def test_upload_bad_inputs_return_400(bad_csv: str) -> None:
    resp = client.post(
        "/api/upload",
        files={"file": ("bad.csv", bad_csv.encode("utf-8"), "text/csv")},
    )
    assert resp.status_code == 400
    assert isinstance(resp.json()["detail"], str)


def test_upload_oversized_file_returns_413() -> None:
    oversized = b"source,target,weight\n" + (b"A,B,1.0\n" * (MAX_FILE_SIZE_BYTES // 7 + 100))
    resp = client.post(
        "/api/upload",
        files={"file": ("huge.csv", oversized, "text/csv")},
    )
    assert resp.status_code == 413
    assert isinstance(resp.json()["detail"], str)


def test_analyze_unknown_dataset_returns_404() -> None:
    resp = client.post(
        "/api/analyze",
        json={"dataset_id": "0" * 32},
    )
    assert resp.status_code == 404
    assert isinstance(resp.json()["detail"], str)


def test_analyze_invalid_params_returns_422_array() -> None:
    resp = client.post(
        "/api/analyze",
        json={"dataset_id": "0" * 32, "damping_factor": 1.5},
    )
    assert resp.status_code == 422
    assert isinstance(resp.json()["detail"], list)


def test_analyze_convergence_error_returns_500(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.algorithms.pagerank_engine import PageRankConvergenceError
    from app.api import endpoints

    upload_resp = client.post(
        "/api/upload",
        files={"file": ("sample.csv", SAMPLE_CSV.encode("utf-8"), "text/csv")},
    )
    dataset_id = upload_resp.json()["dataset_id"]

    def fake_pagerank(*args: object, **kwargs: object) -> dict[str, float]:
        raise PageRankConvergenceError("PageRank failed to converge within 1000 iterations.")

    monkeypatch.setattr(endpoints, "run_pagerank", fake_pagerank)
    resp = client.post("/api/analyze", json={"dataset_id": dataset_id})
    assert resp.status_code == 500
    assert isinstance(resp.json()["detail"], str)
    assert "converge" in resp.json()["detail"].lower()
