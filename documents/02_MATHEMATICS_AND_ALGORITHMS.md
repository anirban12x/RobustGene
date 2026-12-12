# 02 · Mathematics and Algorithms

**Source of Truth:** `02_Algorithms.md`  
**Implementations:**
- Python (authoritative backend): `backend/app/algorithms/`
- TypeScript (Vercel serverless parity): `frontend/src/lib/robustgene-engine.ts`

---

## 1. Graph Construction (`graph_builder.py`)
Given CSV columns `source, target, weight`:
1. Strip whitespace from gene IDs; drop rows with missing/empty `source` or `target`.
2. Empty `weight` defaults to `1.0`. Non-numeric, non-finite (`NaN`, `inf`), or non-positive (`<= 0`) weights raise `GraphValidationError` (HTTP `400`).
3. Drop self-loops (`u == v`).
4. Build an undirected graph `G = (V, E, W)`. Duplicate undirected edges (`A-B`, `B-A`) keep `max(weight)`.
5. Enforce `5 <= N <= 5,000` and `10 <= M <= 50,000` (file size `<= 5 MB`).
6. Base graph `G` is never mutated; all perturbations operate on `G.copy()`.

---

## 2. Baseline Weighted PageRank (`pagerank_engine.py`)
$$PR(v) = \frac{1-d}{N} + d \sum_{u \in Nbr(v)} PR(u)\,\frac{W(u,v)}{\sum_{w \in Nbr(u)} W(u,w)}$$

- NetworkX call: `nx.pagerank(G, alpha=d, weight="weight", max_iter=1000, tol=1e-10)`.
- Dangling/isolated nodes teleport uniformly over all `N` nodes.
- **Deterministic Ranking (`rank_scores`):** Round scores to 12 decimal places (`round(score, 12)`), sort descending, break ties alphabetically by gene ID (`1 = highest`).

---

## 3. Stability-Weighted Influence — SWI (`perturbation.py`)
For `k = 1 .. K` (with `K` capped at `30` when `M > 20,000`):
1. Create isolated generator `rng = default_rng(S + k)` (no global RNG).
2. Copy `G` and canonically sort undirected edges `(min(u,v), max(u,v))`.
3. Select `max(1, round(p * M))` edges without replacement.
4. For each selected edge, with 50/50 probability either **remove** it or **multiply weight** by `Uniform(0.5, 1.5)`.
5. Recompute PageRank and record `Rank_k(v)` for all `N` nodes.

$$\sigma(v) = \sqrt{\frac{1}{K}\sum_{k=1}^{K}\left(Rank_k(v) - \overline{Rank}(v)\right)^2}, \qquad Stability(v) = \mathrm{clip}\left(1 - \frac{\sigma(v)}{N},\,0,\,1\right)$$

- `top10_frequency(v)`: fraction of `K` runs where `Rank_k(v) <= min(10, N)`. Displayed to the user, **not** multiplied into `RobustScore`.

---

## 4. Adversarial Perturbation Testing — APT (`perturbation.py`)
1. Select `num_hubs = min(N - 1, 100, max(5, ceil(top_k_fraction * N)))` top baseline hubs.
2. Remove **one hub `h` at a time** (`G_h = G.copy(); G_h.remove_node(h)`) and recompute PageRank `PR_h`.
3. For every gene `i != h`:
   $$expected_h(i) = \frac{PR(i)}{1 - PR(h)}, \qquad change_h(i) = \frac{|PR_h(i) - expected_h(i)|}{expected_h(i)}$$
4. $Vulnerability(i) = \min\left(1,\,\mathrm{mean}_{h \neq i}\;change_h(i)\right)$ (or `0.0` if no `h != i`).

**Why single-hub & no min-max scaling?**
- Removing all hubs at once forces hubs to vulnerability `1.0` (`RobustScore = 0`) by construction.
- Min-max scaling forces at least one gene to `1.0` (`RobustScore = 0`) regardless of actual shift size.

---

## 5. Robust Score & Summary Metrics (`scoring.py`, `metrics.py`)
$$RobustScore(v) = PR(v) \times Stability(v) \times (1 - Vulnerability(v))$$

- Computed from unrounded values; rounded only for display in the UI Trace Dialog.
- Summary metrics: `spearman_correlation`, `top_10_overlap_jaccard`, `avg_stability`, `avg_vulnerability`.
- Held-out validation (`metrics.py::held_out_retention`): evaluates top-`min(10, N)` retention across unseen noisy trials (`S + 10000 + k`).

---

## 6. Reference Verification (`TP53` on 7-Gene Sample CSV)
On the 7-gene, 10-edge Sample CSV (`01_Architecture.md` Section 8, `d=0.85`):
- `TP53`: Rank `#1`, `PR = 0.195969` (`0.196`), `Vulnerability = 0.109202` (`0.109`)
- `EP300`: Rank `#2`, `PR = 0.149913` (`0.150`), `Vulnerability = 0.072207` (`0.072`)
- `EGFR`: Rank `#3`, `PR = 0.149141` (`0.149`), `Vulnerability = 0.139579` (`0.140`)
*(Note: `02_Algorithms.md` Section 10 was reconciled during Gate G1 to match exact `nx.pagerank` output rather than weakening the `0.001` test tolerance.)*
