import type {
  AnalysisResponse,
  GeneResult,
  GraphData,
  GraphLink,
  GraphStats,
  MetricsSummary,
} from "./types";

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const MIN_NODES = 5;
export const MIN_EDGES = 10;
export const MAX_NODES = 5000;
export const MAX_EDGES = 50000;
export const LARGE_GRAPH_EDGE_THRESHOLD = 20000;
export const LARGE_GRAPH_MAX_VARIANTS = 30;

export class GraphValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GraphValidationError";
  }
}

export interface InternalGraph {
  nodes: string[];
  adj: Map<string, Map<string, number>>;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function parseWeight(raw: string | undefined, rowNum: number): number {
  if (raw === undefined) return 1.0;
  const trimmed = raw.trim();
  if (trimmed === "") return 1.0;
  const val = Number(trimmed);
  if (!Number.isFinite(val) || val <= 0) {
    throw new GraphValidationError(
      `Invalid weight '${raw}' at row ${rowNum}: must be a positive finite number.`,
    );
  }
  return val;
}

export function buildGraphFromCsvText(csvText: string): InternalGraph {
  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .filter((ln) => ln.trim().length > 0);

  if (lines.length === 0) {
    throw new GraphValidationError("Invalid CSV: file is empty.");
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.trim());
  const required = ["source", "target", "weight"];
  const missing = required.filter((c) => !headers.includes(c));
  if (missing.length > 0) {
    throw new GraphValidationError(
      `Invalid CSV: missing required column(s): ${missing.join(", ")}.`,
    );
  }

  const srcIdx = headers.indexOf("source");
  const tgtIdx = headers.indexOf("target");
  const wIdx = headers.indexOf("weight");

  const adj = new Map<string, Map<string, number>>();
  const ensureNode = (id: string) => {
    if (!adj.has(id)) adj.set(id, new Map());
  };

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const src = (cols[srcIdx] ?? "").trim();
    const tgt = (cols[tgtIdx] ?? "").trim();
    if (!src || !tgt) continue;

    const w = parseWeight(cols[wIdx], i + 1);
    if (src === tgt) continue;

    ensureNode(src);
    ensureNode(tgt);
    const existing = adj.get(src)!.get(tgt);
    if (existing === undefined || w > existing) {
      adj.get(src)!.set(tgt, w);
      adj.get(tgt)!.set(src, w);
    }
  }

  const nodes = Array.from(adj.keys()).sort();
  let edgeCount = 0;
  for (const [u, nbrs] of Array.from(adj.entries())) {
    for (const v of Array.from(nbrs.keys())) {
      if (u < v) edgeCount++;
    }
  }

  if (nodes.length < MIN_NODES || edgeCount < MIN_EDGES) {
    throw new GraphValidationError(
      `Graph too small (${nodes.length} nodes, ${edgeCount} edges): requires at least ${MIN_NODES} nodes and ${MIN_EDGES} edges.`,
    );
  }
  if (nodes.length > MAX_NODES || edgeCount > MAX_EDGES) {
    throw new GraphValidationError(
      `Graph exceeds limits (${nodes.length} nodes, ${edgeCount} edges): maximum is ${MAX_NODES} nodes and ${MAX_EDGES} edges.`,
    );
  }

  return { nodes, adj };
}

export function buildInternalGraphFromGraphData(data: GraphData): InternalGraph {
  const adj = new Map<string, Map<string, number>>();
  for (const n of data.nodes) {
    adj.set(n.id, new Map());
  }
  for (const l of data.links) {
    const u = String(l.source);
    const v = String(l.target);
    if (u === v) continue;
    if (!adj.has(u)) adj.set(u, new Map());
    if (!adj.has(v)) adj.set(v, new Map());
    const w = Number(l.weight) || 1.0;
    const prev = adj.get(u)!.get(v);
    if (prev === undefined || w > prev) {
      adj.get(u)!.set(v, w);
      adj.get(v)!.set(u, w);
    }
  }
  return { nodes: Array.from(adj.keys()).sort(), adj };
}

export function toGraphStatsAndData(graph: InternalGraph): {
  stats: GraphStats;
  graph_data: GraphData;
} {
  const n = graph.nodes.length;
  const links: GraphLink[] = [];
  for (const u of graph.nodes) {
    const nbrs = graph.adj.get(u)!;
    for (const [v, weight] of Array.from(nbrs.entries())) {
      if (u < v) links.push({ source: u, target: v, weight });
    }
  }
  links.sort((a, b) =>
    a.source === b.source ? a.target.localeCompare(b.target) : a.source.localeCompare(b.source),
  );
  const m = links.length;
  const density = n > 1 ? Number(((2 * m) / (n * (n - 1))).toFixed(6)) : 0;
  return {
    stats: { total_nodes: n, total_edges: m, density },
    graph_data: {
      nodes: graph.nodes.map((id) => ({ id })),
      links,
    },
  };
}

export function runPageRank(graph: InternalGraph, damping = 0.85): Map<string, number> {
  const nodes = graph.nodes;
  const n = nodes.length;
  if (n === 0) return new Map();

  const idxOf = new Map<string, number>();
  nodes.forEach((id, i) => idxOf.set(id, i));

  const outWeights = new Float64Array(n);
  const neighbors: Array<Array<[number, number]>> = Array.from({ length: n }, () => []);

  for (let i = 0; i < n; i++) {
    const nbrs = graph.adj.get(nodes[i])!;
    let sum = 0;
    for (const [vId, w] of Array.from(nbrs.entries())) {
      const j = idxOf.get(vId)!;
      neighbors[i].push([j, w]);
      sum += w;
    }
    outWeights[i] = sum;
  }

  let x = new Float64Array(n).fill(1 / n);
  let xNext = new Float64Array(n);
  const maxIter = 1000;
  const tol = 1e-10;

  for (let iter = 0; iter < maxIter; iter++) {
    let danglingSum = 0;
    for (let i = 0; i < n; i++) {
      if (outWeights[i] === 0) danglingSum += x[i];
    }

    const base = (1 - damping) / n + (damping * danglingSum) / n;
    xNext.fill(base);

    for (let i = 0; i < n; i++) {
      const wSum = outWeights[i];
      if (wSum === 0) continue;
      const share = (damping * x[i]) / wSum;
      for (const [j, w] of neighbors[i]) {
        xNext[j] += share * w;
      }
    }

    let err = 0;
    for (let i = 0; i < n; i++) {
      err += Math.abs(xNext[i] - x[i]);
    }
    const tmp = x;
    x = xNext;
    xNext = tmp;
    if (err < n * tol) break;
  }

  const result = new Map<string, number>();
  nodes.forEach((id, i) => result.set(id, x[i]));
  return result;
}

export function rankScores(scores: Map<string, number>): Map<string, number> {
  const ordered = Array.from(scores.keys()).sort((a, b) => {
    const sa = Math.round(scores.get(a)! * 1e12);
    const sb = Math.round(scores.get(b)! * 1e12);
    if (sb !== sa) return sb - sa;
    return a.localeCompare(b);
  });
  const ranks = new Map<string, number>();
  ordered.forEach((id, idx) => ranks.set(id, idx + 1));
  return ranks;
}

// Deterministic Mulberry32 PRNG seeded per trial (seed + k)
function makeSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cloneGraph(graph: InternalGraph): InternalGraph {
  const adj = new Map<string, Map<string, number>>();
  for (const [u, nbrs] of Array.from(graph.adj.entries())) {
    adj.set(u, new Map(nbrs));
  }
  return { nodes: [...graph.nodes], adj };
}

function spearmanCorrelation(a: number[], b: number[]): number {
  const n = a.length;
  if (n < 2) return 1.0;
  const meanA = a.reduce((s, v) => s + v, 0) / n;
  const meanB = b.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const den = Math.sqrt(denA * denB);
  return den === 0 ? 1.0 : num / den;
}

export function runFullAnalysis(
  graph: InternalGraph,
  params: {
    damping_factor: number;
    perturbation_rate: number;
    num_variants: number;
    top_k_fraction: number;
    seed: number;
  },
): AnalysisResponse {
  const t0 = performance.now();
  const nodes = graph.nodes;
  const n = nodes.length;

  const sortedEdges: Array<[string, string]> = [];
  for (const u of nodes) {
    for (const v of Array.from(graph.adj.get(u)!.keys())) {
      if (u < v) sortedEdges.push([u, v]);
    }
  }
  sortedEdges.sort((a, b) =>
    a[0] === b[0] ? a[1].localeCompare(b[1]) : a[0].localeCompare(b[0]),
  );
  const m = sortedEdges.length;

  const numVariantsUsed =
    m > LARGE_GRAPH_EDGE_THRESHOLD
      ? Math.min(params.num_variants, LARGE_GRAPH_MAX_VARIANTS)
      : params.num_variants;

  const baseline = runPageRank(graph, params.damping_factor);
  const baselineRanks = rankScores(baseline);

  // SWI
  const numSelect = m > 0 ? Math.min(m, Math.max(1, Math.round(params.perturbation_rate * m))) : 0;
  const topN = Math.min(10, n);
  const rankSums = new Float64Array(n);
  const rankSqSums = new Float64Array(n);
  const top10Counts = new Float64Array(n);

  for (let k = 1; k <= numVariantsUsed; k++) {
    const rng = makeSeededRng(params.seed + k);
    const gk = cloneGraph(graph);

    if (numSelect > 0) {
      // Partial Fisher-Yates without replacement
      const indices = Array.from({ length: m }, (_, idx) => idx);
      for (let i = 0; i < numSelect; i++) {
        const j = i + Math.floor(rng() * (m - i));
        const tmp = indices[i];
        indices[i] = indices[j];
        indices[j] = tmp;

        const [u, v] = sortedEdges[indices[i]];
        if (rng() < 0.5) {
          gk.adj.get(u)!.delete(v);
          gk.adj.get(v)!.delete(u);
        } else {
          const factor = 0.5 + rng();
          const newW = gk.adj.get(u)!.get(v)! * factor;
          gk.adj.get(u)!.set(v, newW);
          gk.adj.get(v)!.set(u, newW);
        }
      }
    }

    const prK = runPageRank(gk, params.damping_factor);
    const ranksK = rankScores(prK);
    for (let i = 0; i < n; i++) {
      const r = ranksK.get(nodes[i])!;
      rankSums[i] += r;
      rankSqSums[i] += r * r;
      if (r <= topN) top10Counts[i] += 1;
    }
  }

  const stability = new Map<string, number>();
  const top10Freq = new Map<string, number>();
  for (let i = 0; i < n; i++) {
    const mean = rankSums[i] / numVariantsUsed;
    const variance = Math.max(0, rankSqSums[i] / numVariantsUsed - mean * mean);
    const std = Math.sqrt(variance);
    const stab = Math.min(1, Math.max(0, 1 - std / n));
    stability.set(nodes[i], stab);
    top10Freq.set(nodes[i], top10Counts[i] / numVariantsUsed);
  }

  // APT
  const numHubs = Math.min(n - 1, 100, Math.max(5, Math.ceil(params.top_k_fraction * n)));
  const hubs = [...nodes]
    .sort((a, b) => baselineRanks.get(a)! - baselineRanks.get(b)!)
    .slice(0, numHubs);

  const changeSums = new Map<string, number>(nodes.map((id) => [id, 0]));
  const changeCounts = new Map<string, number>(nodes.map((id) => [id, 0]));

  for (const hub of hubs) {
    const gh = cloneGraph(graph);
    gh.adj.delete(hub);
    for (const nbrs of Array.from(gh.adj.values())) {
      nbrs.delete(hub);
    }
    gh.nodes = gh.nodes.filter((id) => id !== hub);

    const prH = runPageRank(gh, params.damping_factor);
    const denom = 1 - baseline.get(hub)!;
    for (const gene of nodes) {
      if (gene === hub) continue;
      const expected = denom > 0 ? baseline.get(gene)! / denom : 0;
      const change = expected > 0 ? Math.abs(prH.get(gene)! - expected) / expected : 0;
      changeSums.set(gene, changeSums.get(gene)! + change);
      changeCounts.set(gene, changeCounts.get(gene)! + 1);
    }
  }

  const vulnerability = new Map<string, number>();
  for (const gene of nodes) {
    const cnt = changeCounts.get(gene)!;
    vulnerability.set(gene, cnt === 0 ? 0 : Math.min(1, changeSums.get(gene)! / cnt));
  }

  // Robust Score
  const robustScores = new Map<string, number>();
  for (const gene of nodes) {
    robustScores.set(
      gene,
      baseline.get(gene)! * stability.get(gene)! * (1 - vulnerability.get(gene)!),
    );
  }
  const robustRanks = rankScores(robustScores);

  const genes: GeneResult[] = [...nodes]
    .sort((a, b) => robustRanks.get(a)! - robustRanks.get(b)!)
    .map((id) => ({
      id,
      baseline_score: baseline.get(id)!,
      baseline_rank: baselineRanks.get(id)!,
      stability_score: stability.get(id)!,
      vulnerability_score: vulnerability.get(id)!,
      robust_score: robustScores.get(id)!,
      robust_rank: robustRanks.get(id)!,
      top10_frequency: top10Freq.get(id)!,
    }));

  const bVec = nodes.map((g) => baselineRanks.get(g)!);
  const rVec = nodes.map((g) => robustRanks.get(g)!);
  const baseTop = new Set(nodes.filter((g) => baselineRanks.get(g)! <= topN));
  const robTop = new Set(nodes.filter((g) => robustRanks.get(g)! <= topN));
  let inter = 0;
  for (const g of Array.from(baseTop)) if (robTop.has(g)) inter++;
  const unionSize = new Set([...Array.from(baseTop), ...Array.from(robTop)]).size;

  const metrics: MetricsSummary = {
    spearman_correlation: spearmanCorrelation(bVec, rVec),
    top_10_overlap_jaccard: unionSize > 0 ? inter / unionSize : 0,
    avg_stability: nodes.reduce((s, g) => s + stability.get(g)!, 0) / n,
    avg_vulnerability: nodes.reduce((s, g) => s + vulnerability.get(g)!, 0) / n,
  };

  return {
    status: "success",
    execution_time_ms: Math.max(1, Math.round(performance.now() - t0)),
    seed_used: params.seed,
    num_variants_used: numVariantsUsed,
    metrics,
    genes,
  };
}
