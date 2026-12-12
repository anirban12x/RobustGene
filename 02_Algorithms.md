# Algorithmic Core and Mathematical Specification: RobustGene

## 1. Scope

This document defines the backend algorithms. Implement them as written, using `networkx`, `numpy`, `scipy` and `pandas`. It reads together with `01_PRD.md`, `01_Architecture.md` and `03_API_Contracts.md`.

**Notation:** `G = (V, E, W)`, `N = |V|`, `M = |E|`, `d` = damping factor, `p` = perturbation rate, `K` = number of variants, `S` = base seed.

---

## 2. Module 1: Graph Construction (`graph_builder.py`)

**Input:** CSV with columns `source`, `target`, `weight`.

1. Reject the file if a required column is absent.
2. Read gene IDs as strings and strip whitespace. Drop rows with a missing or empty `source` or `target`.
3. A missing `weight` defaults to `1.0`. A non-numeric, non-finite or non-positive weight is an error.
4. Drop self-loops.
5. Build an undirected `nx.Graph`. For duplicate edges (including `A-B` and `B-A`), keep the maximum weight.
6. Require `N >= 5` and `M >= 10`.

Build the base graph once. Perturbations work on `G.copy()` and never modify the base graph.

---

## 3. Module 2: Baseline PageRank (`pagerank_engine.py`)

```python
nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)
```

For an undirected weighted graph:

$$PR(v) = \frac{1-d}{N} + d \sum_{u \in Nbr(v)} PR(u)\,\frac{W(u,v)}{\sum_{w \in Nbr(u)} W(u,w)}$$

A node with no edges spreads its score uniformly over all nodes (NetworkX default).

**Ranking:** 1 = highest score. Round scores to 12 decimals before sorting, then break ties by gene ID. Use this one ranking function everywhere.

---

## 4. Module 3: Stochastic Perturbation, SWI (`perturbation.py`)

For `k = 1 .. K`:

1. Create `rng = numpy.random.default_rng(S + k)`.
2. Copy the graph: `G_k = G.copy()`.
3. Sort the edge list (endpoints sorted within each edge) so selection is reproducible.
4. Select `max(1, round(p * M))` edges without replacement.
5. For each selected edge, with equal probability:
   - remove it, or
   - multiply its weight by a factor drawn from `Uniform(0.5, 1.5)`.
6. Keep all nodes. Run PageRank on `G_k` and record every gene's rank.

**Stability:**

$$\sigma(v) = \sqrt{\frac{1}{K}\sum_{k=1}^{K}\left(Rank_k(v) - \overline{Rank}(v)\right)^2}$$

$$Stability(v) = \mathrm{clip}\left(1 - \frac{\sigma(v)}{N},\ 0,\ 1\right)$$

**Top-10 frequency** (`top10_frequency`): the fraction of the `K` variants in which the gene ranks within the top `min(10, N)`. It is shown to the user and is not part of the Robust Score.

Dividing by `N` is a simple scale, so on large graphs most values will sit close to 1.

---

## 5. Module 4: Targeted Perturbation, APT (`perturbation.py`)

**Hubs:** the genes with the best baseline rank, numbering `min(N - 1, 100, max(5, ceil(top_k_fraction * N)))`.

Remove **one hub at a time**. For each hub `h`:

1. `G_h = G.copy()`, then remove `h` and its edges.
2. Run PageRank on `G_h`.
3. For every other gene `i`:

$$expected_h(i) = \frac{PR(i)}{1 - PR(h)}$$

$$change_h(i) = \frac{|PR_h(i) - expected_h(i)|}{expected_h(i)}$$

The `expected` term removes the increase every gene gets simply because `h`'s score is redistributed.

**Vulnerability:**

$$Vulnerability(i) = \min\left(1,\ \text{mean of } change_h(i) \text{ over all hubs } h \ne i\right)$$

If there is no hub other than `i`, the value is 0.

**Do not:**
- remove all hubs at once and assign them vulnerability 1.0. Their Robust Score would be exactly 0, pushing the most central genes to the bottom by construction.
- min-max scale the changes. It forces one gene to 1.0 (score 0) however small its change is.

---

## 6. Module 5: Robust Score (`scoring.py`)

$$RobustScore(v) = PR(v) \times Stability(v) \times (1 - Vulnerability(v))$$

- `PR(v)` carries baseline importance.
- `Stability(v)` penalizes genes whose rank moves under random noise.
- `1 - Vulnerability(v)` penalizes genes whose score depends on particular hubs.

Sort by Robust Score (same tie rule) and assign `robust_rank`.

This is a **heuristic**. A different ranking is not automatically a better one.

---

## 7. Module 6: Evaluation (`metrics.py`)

### 7.1 Agreement with baseline
- **Spearman:** `scipy.stats.spearmanr(baseline_ranks, robust_ranks)`
- **Top-n Jaccard:** `n = min(10, N)`; `|Base ∩ Robust| / |Base ∪ Robust|`
- **Average stability** and **average vulnerability** across all genes

These measure how much the ranking changed, not whether it improved.

### 7.2 Held-out validation (in `test_algo.py`)
1. Generate 50 new noisy graphs with seeds not used for scoring (`S + 10000 + k`).
2. In each, compute the fraction of the **baseline** top-n that stays in the top-n.
3. Do the same for the **robust** top-n.
4. Report both averages, including when the robust set does no better.

This tests resilience to the same kind of noise only. A claim of biological relevance needs comparison against a curated disease-gene list.

---

## 8. Implementation Rules

- Pure, typed, documented functions in `backend/app/algorithms/`.
- Suggested signatures:
  - `run_pagerank(graph, damping) -> dict[str, float]`
  - `run_swi(graph, k, p, damping, seed) -> tuple[dict[str, float], dict[str, float]]` (stability, top-10 frequency)
  - `run_apt(graph, baseline, top_k_fraction, damping) -> dict[str, float]` (vulnerability)
- Loop only over variants and hubs; use NetworkX for PageRank itself.
- No global random state. Log the base seed and return it as `seed_used`.
- If PageRank fails to converge, return a clear error.
- The same input, parameters and library versions must give identical results.
- For graphs with `M > 20,000`, cap `K` at 30, log it, and return the actual count as `num_variants_used`.

---

## 9. Complexity

`I` = PageRank iterations, `h` = number of hubs.

| Step | Time |
|---|---|
| Baseline | `O(I(V + E))` |
| SWI | `O(K · I(V + E))` |
| APT | `O(h · I(V + E))` |

Extra memory is `O(K · V)` for SWI ranks and `O(h · V)` for APT changes, plus one graph copy at a time. Measure run time on the real dataset before the demo.

---

## 10. Reference Check

For the sample CSV in `01_Architecture.md` with default parameters (7 genes, so 5 hubs), these values do not depend on random numbers. Match them within 0.001:

| Gene | Baseline rank | PageRank | Vulnerability |
|---|---|---|---|
| TP53 | 1 | 0.191 | 0.109 |
| EGFR | 2 | 0.150 | 0.135 |
| EP300 | 3 | 0.146 | 0.060 |
| MDM2 | 4 | 0.136 | 0.065 |
| GRB2 | 5 | 0.131 | 0.085 |
| BRCA1 | 6 | 0.129 | 0.051 |
| SOS1 | 7 | 0.118 | 0.156 |
