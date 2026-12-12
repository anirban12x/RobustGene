"""Scientific evaluation suite for RobustGene (Gate G4, Section 5).

Runs:
1. Synthetic scale-free benchmark (30 graphs x 3 noise types x 3 noise rates).
2. Real Yeast PPI benchmark (STRING v12.0 >= 700 vs SGD null inviable essential genes, 10 seeds).
3. Top-gene predictiveness (AUROC & correlation of PageRank vs Stability vs Top-10 Freq).
4. Parameter sensitivity analysis (perturbation_rate, K, damping, top_k_fraction).
5. Runtime scaling vs network size N (100 to 2000 nodes).

Writes CSV tables, metadata JSON, and PNG figures to results/.
"""

from __future__ import annotations

import csv
import gzip
import json
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import networkx as nx
import numpy as np
from scipy.stats import spearmanr, t as student_t

BACKEND_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.algorithms.metrics import held_out_retention
from app.algorithms.pagerank_engine import run_pagerank
from app.algorithms.perturbation import run_apt, run_swi_with_mean_pr
from app.algorithms.scoring import compute_robust_scores
from app.utils.helpers import effective_num_variants, make_rng, rank_scores

DATA_DIR = Path(__file__).resolve().parent / "data"
RESULTS_DIR = REPO_ROOT / "results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

METHOD_NAMES = [
    "Degree",
    "PageRank",
    "PR x Stability",
    "PR x (1 - Vulnerability)",
    "Robust Score",
    "Mean PageRank",
]


def mean_ci95(values: list[float]) -> tuple[float, float, float]:
    """Return (mean, ci_low, ci_high) using Student's t 95% CI."""
    arr = np.asarray(values, dtype=np.float64)
    mean = float(np.mean(arr))
    if len(arr) < 2:
        return mean, mean, mean
    se = float(np.std(arr, ddof=1) / np.sqrt(len(arr)))
    if se == 0.0:
        return mean, mean, mean
    t_crit = float(student_t.ppf(0.975, df=len(arr) - 1))
    margin = t_crit * se
    return mean, mean - margin, mean + margin


def precision_at_k(ranks: dict[str, int], truth: set[str], k: int) -> float:
    top_k = [g for g, r in ranks.items() if r <= k]
    if not top_k:
        return 0.0
    return len(set(top_k) & truth) / float(len(top_k))


def average_precision(ranks: dict[str, int], truth: set[str]) -> float:
    """Compute exact Average Precision over a full ranking."""
    if not truth:
        return 0.0
    ordered = sorted(ranks.keys(), key=lambda g: ranks[g])
    hits = 0
    sum_prec = 0.0
    for idx, gene in enumerate(ordered, start=1):
        if gene in truth:
            hits += 1
            sum_prec += hits / float(idx)
    return sum_prec / float(len(truth))


def compute_auroc(scores: list[float], labels: list[int]) -> float:
    """Compute AUROC via Mann-Whitney U / rank sum (handles ties)."""
    pos = sum(labels)
    neg = len(labels) - pos
    if pos == 0 or neg == 0:
        return 0.5
    order = sorted(range(len(scores)), key=lambda i: scores[i])
    ranks = [0.0] * len(scores)
    i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and scores[order[j + 1]] == scores[order[i]]:
            j += 1
        avg_rank = (i + 1 + j + 1) / 2.0
        for idx in range(i, j + 1):
            ranks[order[idx]] = avg_rank
        i = j + 1
    pos_rank_sum = sum(ranks[idx] for idx, lbl in enumerate(labels) if lbl == 1)
    return float((pos_rank_sum - pos * (pos + 1) / 2.0) / (pos * neg))


def evaluate_all_methods(
    graph: nx.Graph,
    seed: int,
    *,
    k: int = 50,
    p: float = 0.10,
    damping: float = 0.85,
    top_k_fraction: float = 0.05,
    precomputed: tuple[dict[str, float], dict[str, float], dict[str, float]] | None = None,
) -> tuple[dict[str, dict[str, int]], dict[str, float], dict[str, float], dict[str, float]]:
    """Run all 6 methods on a graph and return (ranks_by_method, baseline, stability, top10_freq)."""
    if precomputed is not None:
        degree_scores, baseline, vulnerability = precomputed
    else:
        degree_scores = {str(n): float(d) for n, d in graph.degree(weight="weight")}
        baseline = run_pagerank(graph, damping=damping)
        vulnerability = run_apt(graph, baseline, top_k_fraction=top_k_fraction, damping=damping)

    k_eff = effective_num_variants(graph.number_of_edges(), k)
    stability, top10_freq, mean_pr = run_swi_with_mean_pr(
        graph, k=k_eff, p=p, damping=damping, seed=seed
    )

    pr_stab = {g: baseline[g] * stability[g] for g in baseline}
    pr_vuln = {g: baseline[g] * (1.0 - vulnerability[g]) for g in baseline}
    robust = compute_robust_scores(baseline, stability, vulnerability)

    scores_by_method = {
        "Degree": degree_scores,
        "PageRank": baseline,
        "PR x Stability": pr_stab,
        "PR x (1 - Vulnerability)": pr_vuln,
        "Robust Score": robust,
        "Mean PageRank": mean_pr,
    }
    ranks_by_method = {m: rank_scores(s) for m, s in scores_by_method.items()}
    return ranks_by_method, baseline, stability, top10_freq


def corrupt_graph(graph: nx.Graph, noise_type: str, rate: float, seed: int) -> nx.Graph:
    """Create a noisy copy by removing, adding, or both-perturbing edges."""
    rng = make_rng(seed)
    noisy = graph.copy()
    edges = sorted((min(u, v), max(u, v)) for u, v in noisy.edges())
    nodes = sorted(noisy.nodes())
    m = len(edges)
    n_ops = max(1, round(rate * m))

    if noise_type in ("remove", "both"):
        remove_count = n_ops if noise_type == "remove" else max(1, n_ops // 2)
        chosen = rng.choice(m, size=min(m, remove_count), replace=False)
        for idx in chosen:
            u, v = edges[int(idx)]
            if noisy.has_edge(u, v):
                noisy.remove_edge(u, v)

    if noise_type in ("add", "both"):
        add_count = n_ops if noise_type == "add" else max(1, n_ops // 2)
        added = 0
        attempts = 0
        while added < add_count and attempts < add_count * 20:
            attempts += 1
            u = nodes[int(rng.integers(0, len(nodes)))]
            v = nodes[int(rng.integers(0, len(nodes)))]
            if u != v and not noisy.has_edge(u, v):
                noisy.add_edge(u, v, weight=float(rng.uniform(0.4, 1.0)))
                added += 1

    return noisy


def run_synthetic_benchmark() -> tuple[list[dict], list[dict]]:
    """Synthetic scale-free benchmark: 30 graphs x 3 noise types x 3 noise rates."""
    print("Running synthetic scale-free benchmark (270 graph runs)...")
    rows: list[dict] = []
    pred_records: list[dict] = []

    for noise_type in ("remove", "add", "both"):
        for rate in (0.10, 0.20, 0.30):
            per_method: dict[str, dict[str, list[float]]] = {
                m: {"p10": [], "p50": [], "ap": [], "ret10": []} for m in METHOD_NAMES
            }

            for g_idx in range(30):
                graph_seed = 1000 + g_idx
                clean = nx.barabasi_albert_graph(300, 3, seed=graph_seed)
                rng = make_rng(graph_seed)
                clean_str = nx.Graph()
                for u, v in clean.edges():
                    clean_str.add_edge(
                        f"G{u:03d}", f"G{v:03d}", weight=float(rng.uniform(0.4, 1.0))
                    )

                clean_pr = run_pagerank(clean_str, damping=0.85)
                clean_ranks = rank_scores(clean_pr)
                truth_10 = {g for g, r in clean_ranks.items() if r <= 10}
                truth_50 = {g for g, r in clean_ranks.items() if r <= 50}

                noisy = corrupt_graph(clean_str, noise_type, rate, seed=5000 + g_idx * 10 + int(rate * 100))
                ranks_by_method, baseline, stability, top10_freq = evaluate_all_methods(
                    noisy, seed=42 + g_idx, k=30, p=0.10, damping=0.85, top_k_fraction=0.05
                )

                # Held-out retention on noisy graph for PageRank vs Robust Score
                ret_base, ret_rob = held_out_retention(
                    noisy,
                    ranks_by_method["PageRank"],
                    ranks_by_method["Robust Score"],
                    num_trials=10,
                    p=0.10,
                    damping=0.85,
                    seed=42 + g_idx,
                )

                for m in METHOD_NAMES:
                    r_m = ranks_by_method[m]
                    per_method[m]["p10"].append(precision_at_k(r_m, truth_10, 10))
                    per_method[m]["p50"].append(precision_at_k(r_m, truth_50, 50))
                    per_method[m]["ap"].append(average_precision(r_m, truth_50))
                    if m == "PageRank":
                        per_method[m]["ret10"].append(ret_base)
                    elif m == "Robust Score":
                        per_method[m]["ret10"].append(ret_rob)

                # Predictiveness among top-50 baseline PageRank genes
                top50_genes = [g for g, r in ranks_by_method["PageRank"].items() if r <= 50]
                labels = [1 if g in truth_50 else 0 for g in top50_genes]
                if 0 < sum(labels) < len(labels):
                    pred_records.append(
                        {
                            "noise_type": noise_type,
                            "rate": rate,
                            "auroc_pr": compute_auroc([baseline[g] for g in top50_genes], labels),
                            "auroc_stability": compute_auroc([stability[g] for g in top50_genes], labels),
                            "auroc_top10_freq": compute_auroc([top10_freq[g] for g in top50_genes], labels),
                        }
                    )

            pr_ap = per_method["PageRank"]["ap"]
            pr_p10 = per_method["PageRank"]["p10"]
            for m in METHOD_NAMES:
                p10_m, p10_lo, p10_hi = mean_ci95(per_method[m]["p10"])
                p50_m, p50_lo, p50_hi = mean_ci95(per_method[m]["p50"])
                ap_m, ap_lo, ap_hi = mean_ci95(per_method[m]["ap"])
                diff_ap = [a - b for a, b in zip(per_method[m]["ap"], pr_ap)]
                dap_m, dap_lo, dap_hi = mean_ci95(diff_ap)
                diff_p10 = [a - b for a, b in zip(per_method[m]["p10"], pr_p10)]
                dp10_m, dp10_lo, dp10_hi = mean_ci95(diff_p10)
                ret_vals = per_method[m]["ret10"]
                ret_m = float(np.mean(ret_vals)) if ret_vals else float("nan")
                rows.append(
                    {
                        "noise_type": noise_type,
                        "rate": rate,
                        "method": m,
                        "p10_mean": p10_m,
                        "p10_ci95_lo": p10_lo,
                        "p10_ci95_hi": p10_hi,
                        "p50_mean": p50_m,
                        "p50_ci95_lo": p50_lo,
                        "p50_ci95_hi": p50_hi,
                        "ap_mean": ap_m,
                        "ap_ci95_lo": ap_lo,
                        "ap_ci95_hi": ap_hi,
                        "diff_ap_vs_pr": dap_m,
                        "diff_ap_ci95_lo": dap_lo,
                        "diff_ap_ci95_hi": dap_hi,
                        "diff_p10_vs_pr": dp10_m,
                        "diff_p10_ci95_lo": dp10_lo,
                        "diff_p10_ci95_hi": dp10_hi,
                        "heldout_ret10_mean": ret_m,
                    }
                )

    return rows, pred_records


def load_yeast_dataset() -> tuple[nx.Graph, set[str], dict]:
    """Load STRING v12.0 yeast PPI (>=700) and SGD null-inviable essential ORFs."""
    links_path = DATA_DIR / "4932.protein.links.v12.0.txt.gz"
    pheno_path = DATA_DIR / "phenotype_data.tab"

    graph = nx.Graph()
    with gzip.open(links_path, "rt", encoding="utf-8") as handle:
        next(handle)  # header
        for line in handle:
            parts = line.split()
            if len(parts) < 3:
                continue
            score = int(parts[2])
            if score < 700:
                continue
            u = parts[0].split(".", 1)[1].strip()
            v = parts[1].split(".", 1)[1].strip()
            if u == v:
                continue
            w = score / 1000.0
            if graph.has_edge(u, v):
                if w > graph[u][v]["weight"]:
                    graph[u][v]["weight"] = w
            else:
                graph.add_edge(u, v, weight=w)

    essential: set[str] = set()
    total_pheno_orfs: set[str] = set()
    with pheno_path.open("r", encoding="utf-8") as handle:
        for line in handle:
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 10 and parts[1] == "ORF":
                orf = parts[0].strip()
                total_pheno_orfs.add(orf)
                if parts[6].strip() == "null" and parts[9].strip() == "inviable":
                    essential.add(orf)

    nodes = set(graph.nodes())
    matched_essential = nodes & essential
    unmatched_essential = essential - nodes

    meta = {
        "ppi_source": "STRING v12.0 (Saccharomyces cerevisiae, taxon 4932)",
        "ppi_url": "https://stringdb-downloads.org/download/protein.links.v12.0/4932.protein.links.v12.0.txt.gz",
        "ppi_licence": "CC BY 4.0",
        "confidence_threshold": 700,
        "essential_source": "SGD phenotype_data.tab (ORF, mutant_type=null, observable=inviable)",
        "essential_url": "https://downloads.yeastgenome.org/curation/literature/phenotype_data.tab",
        "essential_licence": "CC BY 4.0",
        "download_date_utc": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "nodes": graph.number_of_nodes(),
        "edges": graph.number_of_edges(),
        "total_essential_orfs_sgd": len(essential),
        "matched_essential_in_ppi": len(matched_essential),
        "unmatched_essential_orfs": len(unmatched_essential),
    }
    return graph, matched_essential, meta


def run_yeast_benchmark() -> tuple[list[dict], list[dict], list[dict], dict]:
    """Evaluate all 6 methods across 10 seeds on the real Yeast PPI network."""
    print("Loading Yeast STRING v12.0 + SGD essential genes...")
    graph, essential, meta = load_yeast_dataset()

    print(f"Precomputing deterministic Degree, PageRank, and APT on {meta['nodes']} nodes...")
    t0 = time.perf_counter()
    degree_scores = {str(n): float(d) for n, d in graph.degree(weight="weight")}
    baseline = run_pagerank(graph, damping=0.85)
    vulnerability = run_apt(graph, baseline, top_k_fraction=0.05, damping=0.85)
    precomputed_sec = time.perf_counter() - t0
    print(f"Precomputed deterministic baseline+APT in {precomputed_sec:.2f}s")

    seeds = list(range(42, 52))  # 10 seeds
    per_method: dict[str, dict[str, list[float]]] = {
        m: {"p10": [], "p50": [], "p100": [], "ap": [], "ret10": []} for m in METHOD_NAMES
    }
    pred_rows: list[dict] = []

    for seed in seeds:
        print(f"  Yeast seed {seed}...")
        ranks_by_method, _, stability, top10_freq = evaluate_all_methods(
            graph,
            seed=seed,
            k=50,  # will be capped to 30 because M=104,188 > 20,000
            p=0.10,
            damping=0.85,
            top_k_fraction=0.05,
            precomputed=(degree_scores, baseline, vulnerability),
        )
        ret_base, ret_rob = held_out_retention(
            graph,
            ranks_by_method["PageRank"],
            ranks_by_method["Robust Score"],
            num_trials=10,
            p=0.10,
            damping=0.85,
            seed=seed,
        )

        for m in METHOD_NAMES:
            r_m = ranks_by_method[m]
            per_method[m]["p10"].append(precision_at_k(r_m, essential, 10))
            per_method[m]["p50"].append(precision_at_k(r_m, essential, 50))
            per_method[m]["p100"].append(precision_at_k(r_m, essential, 100))
            per_method[m]["ap"].append(average_precision(r_m, essential))
            if m == "PageRank":
                per_method[m]["ret10"].append(ret_base)
            elif m == "Robust Score":
                per_method[m]["ret10"].append(ret_rob)

        top100_genes = [g for g, r in ranks_by_method["PageRank"].items() if r <= 100]
        labels = [1 if g in essential else 0 for g in top100_genes]
        pred_rows.append(
            {
                "seed": seed,
                "auroc_pr": compute_auroc([baseline[g] for g in top100_genes], labels),
                "auroc_stability": compute_auroc([stability[g] for g in top100_genes], labels),
                "auroc_top10_freq": compute_auroc([top10_freq[g] for g in top100_genes], labels),
            }
        )

    summary_rows: list[dict] = []
    paired_rows: list[dict] = []
    for m in METHOD_NAMES:
        row = {"method": m}
        for metric in ("p10", "p50", "p100", "ap"):
            mean, lo, hi = mean_ci95(per_method[m][metric])
            row[f"{metric}_mean"] = mean
            row[f"{metric}_ci95_lo"] = lo
            row[f"{metric}_ci95_hi"] = hi
        ret_vals = per_method[m]["ret10"]
        if ret_vals:
            rm, rlo, rhi = mean_ci95(ret_vals)
            row["ret10_mean"] = rm
            row["ret10_ci95_lo"] = rlo
            row["ret10_ci95_hi"] = rhi
        else:
            row["ret10_mean"] = float("nan")
            row["ret10_ci95_lo"] = float("nan")
            row["ret10_ci95_hi"] = float("nan")
        summary_rows.append(row)

        if m != "PageRank":
            p_row = {"method": m}
            for metric in ("p10", "p50", "p100", "ap"):
                diffs = [a - b for a, b in zip(per_method[m][metric], per_method["PageRank"][metric])]
                dm, dlo, dhi = mean_ci95(diffs)
                p_row[f"diff_{metric}_mean"] = dm
                p_row[f"diff_{metric}_ci95_lo"] = dlo
                p_row[f"diff_{metric}_ci95_hi"] = dhi
            paired_rows.append(p_row)

    return summary_rows, paired_rows, pred_rows, meta


def run_sensitivity_and_runtime() -> tuple[list[dict], list[dict]]:
    """Run parameter sensitivity (10 seeds) and runtime scaling vs N."""
    print("Running parameter sensitivity and runtime scaling...")
    g_raw = nx.barabasi_albert_graph(300, 3, seed=42)
    rng = make_rng(42)
    graph = nx.Graph()
    for u, v in g_raw.edges():
        graph.add_edge(f"G{u:03d}", f"G{v:03d}", weight=float(rng.uniform(0.4, 1.0)))

    base_pr = run_pagerank(graph, damping=0.85)
    base_ranks = rank_scores(base_pr)

    sens_rows: list[dict] = []
    sweeps = [
        ("perturbation_rate", [0.05, 0.10, 0.20, 0.30]),
        ("num_variants", [10, 30, 50, 100]),
        ("damping_factor", [0.50, 0.70, 0.85, 0.95]),
        ("top_k_fraction", [0.01, 0.05, 0.10, 0.20]),
    ]
    for param_name, values in sweeps:
        for val in values:
            p = val if param_name == "perturbation_rate" else 0.10
            k = int(val) if param_name == "num_variants" else 50
            d = val if param_name == "damping_factor" else 0.85
            tk = val if param_name == "top_k_fraction" else 0.05

            spearmans: list[float] = []
            jaccards: list[float] = []
            stabilities: list[float] = []
            vulnerabilities: list[float] = []

            pr = run_pagerank(graph, damping=d)
            b_ranks = rank_scores(pr)
            vuln = run_apt(graph, pr, top_k_fraction=tk, damping=d)
            for seed in range(42, 52):
                stab, _, _ = run_swi_with_mean_pr(graph, k=k, p=p, damping=d, seed=seed)
                rob = compute_robust_scores(pr, stab, vuln)
                r_ranks = rank_scores(rob)
                genes = sorted(b_ranks.keys())
                spearmans.append(float(spearmanr([b_ranks[g] for g in genes], [r_ranks[g] for g in genes]).statistic))
                top_b = {g for g in genes if b_ranks[g] <= 10}
                top_r = {g for g in genes if r_ranks[g] <= 10}
                jaccards.append(len(top_b & top_r) / len(top_b | top_r))
                stabilities.append(float(np.mean(list(stab.values()))))
                vulnerabilities.append(float(np.mean(list(vuln.values()))))

            sp_m, sp_lo, sp_hi = mean_ci95(spearmans)
            jac_m, _, _ = mean_ci95(jaccards)
            st_m, _, _ = mean_ci95(stabilities)
            vu_m, _, _ = mean_ci95(vulnerabilities)
            sens_rows.append(
                {
                    "parameter": param_name,
                    "value": val,
                    "spearman_mean": sp_m,
                    "spearman_ci95_lo": sp_lo,
                    "spearman_ci95_hi": sp_hi,
                    "jaccard10_mean": jac_m,
                    "avg_stability": st_m,
                    "avg_vulnerability": vu_m,
                }
            )

    runtime_rows: list[dict] = []
    for n_nodes in (100, 300, 500, 1000, 2000):
        g_n_raw = nx.barabasi_albert_graph(n_nodes, 3, seed=42)
        rng_n = make_rng(42)
        g_n = nx.Graph()
        for u, v in g_n_raw.edges():
            g_n.add_edge(f"G{u:04d}", f"G{v:04d}", weight=float(rng_n.uniform(0.4, 1.0)))
        times_ms: list[float] = []
        for rep in range(3):
            t0 = time.perf_counter()
            evaluate_all_methods(g_n, seed=42 + rep, k=50, p=0.10, damping=0.85, top_k_fraction=0.05)
            times_ms.append((time.perf_counter() - t0) * 1000.0)
        tm, tlo, thi = mean_ci95(times_ms)
        runtime_rows.append(
            {
                "nodes": n_nodes,
                "edges": g_n.number_of_edges(),
                "mean_ms": tm,
                "ci95_lo_ms": tlo,
                "ci95_hi_ms": thi,
            }
        )

    return sens_rows, runtime_rows


def write_csv(path: Path, rows: list[dict]) -> None:
    if not rows:
        return
    with path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)


def generate_figures(
    synth_rows: list[dict],
    yeast_rows: list[dict],
    sens_rows: list[dict],
    runtime_rows: list[dict],
) -> None:
    """Generate 4 publication-quality PNG figures in results/."""
    plt.rcParams.update({"figure.dpi": 150, "axes.grid": True, "grid.alpha": 0.25})

    # Fig 1: Synthetic Average Precision across noise rates (both noise)
    fig, ax = plt.subplots(figsize=(8, 4.8))
    for method in METHOD_NAMES:
        subset = [r for r in synth_rows if r["noise_type"] == "both" and r["method"] == method]
        subset.sort(key=lambda r: r["rate"])
        rates = [r["rate"] * 100 for r in subset]
        aps = [r["ap_mean"] for r in subset]
        ax.plot(rates, aps, marker="o", label=method, linewidth=2)
    ax.set_title("Synthetic Scale-Free (N=300): Average Precision vs. Combined Noise Rate")
    ax.set_xlabel("Edge Perturbation Rate (%)")
    ax.set_ylabel("Average Precision (vs. Clean Top-50 Truth)")
    ax.legend(fontsize=8, loc="best")
    fig.tight_layout()
    fig.savefig(RESULTS_DIR / "fig1_synthetic_precision.png")
    plt.close(fig)

    # Fig 2: Yeast PPI Precision@k and AP with 95% CI
    fig, ax = plt.subplots(figsize=(8.5, 4.8))
    methods = [r["method"] for r in yeast_rows]
    x = np.arange(len(methods))
    width = 0.26
    for idx, (metric, label) in enumerate([("p10", "P@10"), ("p50", "P@50"), ("p100", "P@100")]):
        vals = [r[f"{metric}_mean"] for r in yeast_rows]
        errs = [r[f"{metric}_ci95_hi"] - r[f"{metric}_mean"] for r in yeast_rows]
        ax.bar(x + (idx - 1) * width, vals, width, yerr=errs, capsize=3, label=label)
    ax.set_xticks(x)
    ax.set_xticklabels(methods, rotation=18, ha="right", fontsize=8.5)
    ax.set_ylabel("Precision (Essential Genes)")
    ax.set_title("Yeast STRING v12.0 (>=700): Essential Gene Precision@k (10 Seeds, 95% CI)")
    ax.legend()
    fig.tight_layout()
    fig.savefig(RESULTS_DIR / "fig2_yeast_comparison.png")
    plt.close(fig)

    # Fig 3: Sensitivity (Spearman vs Perturbation Rate & Damping)
    fig, axes = plt.subplots(1, 2, figsize=(9.5, 4))
    for ax_i, (param, xlabel) in enumerate(
        [("perturbation_rate", "Perturbation Rate (p)"), ("damping_factor", "Damping Factor (d)")]
    ):
        sub = [r for r in sens_rows if r["parameter"] == param]
        xs = [r["value"] for r in sub]
        ys = [r["spearman_mean"] for r in sub]
        yerr = [r["spearman_ci95_hi"] - r["spearman_mean"] for r in sub]
        axes[ax_i].errorbar(xs, ys, yerr=yerr, marker="o", capsize=4, linewidth=2, color="#10B981")
        axes[ax_i].set_xlabel(xlabel)
        axes[ax_i].set_ylabel("Spearman Correlation (Base vs Robust)")
        axes[ax_i].set_title(f"Sensitivity: {param}")
    fig.tight_layout()
    fig.savefig(RESULTS_DIR / "fig3_sensitivity.png")
    plt.close(fig)

    # Fig 4: Runtime scaling vs N
    fig, ax = plt.subplots(figsize=(7.5, 4.5))
    ns = [r["nodes"] for r in runtime_rows]
    ms = [r["mean_ms"] / 1000.0 for r in runtime_rows]
    ax.plot(ns, ms, marker="s", linewidth=2, color="#10B981", label="Measured Runtime (s)")
    ax.axhline(10.0, color="#F43F5E", linestyle="--", label="NFR01 Limit (10s @ 1,000 nodes)")
    ax.set_xlabel("Network Size (Nodes, BA m=3)")
    ax.set_ylabel("Execution Time (seconds)")
    ax.set_title("End-to-End Analysis Runtime Scaling")
    ax.legend()
    fig.tight_layout()
    fig.savefig(RESULTS_DIR / "fig4_runtime_scaling.png")
    plt.close(fig)


def main() -> None:
    synth_rows, synth_pred = run_synthetic_benchmark()
    yeast_rows, yeast_paired, yeast_pred, yeast_meta = run_yeast_benchmark()
    sens_rows, runtime_rows = run_sensitivity_and_runtime()

    write_csv(RESULTS_DIR / "synthetic_summary.csv", synth_rows)
    write_csv(RESULTS_DIR / "yeast_summary.csv", yeast_rows)
    write_csv(RESULTS_DIR / "yeast_paired_diffs.csv", yeast_paired)
    write_csv(RESULTS_DIR / "sensitivity_summary.csv", sens_rows)
    write_csv(RESULTS_DIR / "runtime_scaling.csv", runtime_rows)

    # Aggregate predictiveness summary
    pred_summary = [
        {
            "dataset": "Synthetic (BA-300, top-50)",
            "auroc_pr_mean": mean_ci95([r["auroc_pr"] for r in synth_pred])[0],
            "auroc_pr_ci95_lo": mean_ci95([r["auroc_pr"] for r in synth_pred])[1],
            "auroc_pr_ci95_hi": mean_ci95([r["auroc_pr"] for r in synth_pred])[2],
            "auroc_stability_mean": mean_ci95([r["auroc_stability"] for r in synth_pred])[0],
            "auroc_stability_ci95_lo": mean_ci95([r["auroc_stability"] for r in synth_pred])[1],
            "auroc_stability_ci95_hi": mean_ci95([r["auroc_stability"] for r in synth_pred])[2],
            "auroc_top10_freq_mean": mean_ci95([r["auroc_top10_freq"] for r in synth_pred])[0],
            "auroc_top10_freq_ci95_lo": mean_ci95([r["auroc_top10_freq"] for r in synth_pred])[1],
            "auroc_top10_freq_ci95_hi": mean_ci95([r["auroc_top10_freq"] for r in synth_pred])[2],
        },
        {
            "dataset": "Yeast STRING>=700 (top-100)",
            "auroc_pr_mean": mean_ci95([r["auroc_pr"] for r in yeast_pred])[0],
            "auroc_pr_ci95_lo": mean_ci95([r["auroc_pr"] for r in yeast_pred])[1],
            "auroc_pr_ci95_hi": mean_ci95([r["auroc_pr"] for r in yeast_pred])[2],
            "auroc_stability_mean": mean_ci95([r["auroc_stability"] for r in yeast_pred])[0],
            "auroc_stability_ci95_lo": mean_ci95([r["auroc_stability"] for r in yeast_pred])[1],
            "auroc_stability_ci95_hi": mean_ci95([r["auroc_stability"] for r in yeast_pred])[2],
            "auroc_top10_freq_mean": mean_ci95([r["auroc_top10_freq"] for r in yeast_pred])[0],
            "auroc_top10_freq_ci95_lo": mean_ci95([r["auroc_top10_freq"] for r in yeast_pred])[1],
            "auroc_top10_freq_ci95_hi": mean_ci95([r["auroc_top10_freq"] for r in yeast_pred])[2],
        },
    ]
    write_csv(RESULTS_DIR / "predictiveness_summary.csv", pred_summary)

    with (RESULTS_DIR / "evaluation_metadata.json").open("w", encoding="utf-8") as handle:
        json.dump(yeast_meta, handle, indent=2)

    generate_figures(synth_rows, yeast_rows, sens_rows, runtime_rows)
    print("Evaluation complete! Results written to results/.")


if __name__ == "__main__":
    main()
