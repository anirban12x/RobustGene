import { NextResponse } from "next/server";
import {
  buildInternalGraphFromGraphData,
  runFullAnalysis,
} from "@/lib/robustgene-engine";
import { serverGraphStore } from "@/lib/server-store";
import type { GraphData } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      dataset_id?: string;
      damping_factor?: number;
      perturbation_rate?: number;
      num_variants?: number;
      top_k_fraction?: number;
      seed?: number;
      graph_data?: GraphData;
    };

    const datasetId = body.dataset_id ?? "";
    let graph = serverGraphStore.get(datasetId);

    // Stateless serverless fallback (Vercel): rebuild from optional graph_data if instance memory missed
    if (!graph && body.graph_data && Array.isArray(body.graph_data.nodes)) {
      graph = buildInternalGraphFromGraphData(body.graph_data);
      if (datasetId) serverGraphStore.set(datasetId, graph);
    }

    if (!graph) {
      return NextResponse.json(
        { detail: "Unknown dataset_id. Please upload your dataset again." },
        { status: 404 },
      );
    }

    const damping = body.damping_factor ?? 0.85;
    const pRate = body.perturbation_rate ?? 0.1;
    const numVariants = body.num_variants ?? 50;
    const topK = body.top_k_fraction ?? 0.05;
    const seed = body.seed ?? 42;

    if (
      damping < 0.1 ||
      damping > 0.99 ||
      pRate < 0.01 ||
      pRate > 0.5 ||
      numVariants < 10 ||
      numVariants > 200 ||
      topK < 0.01 ||
      topK > 0.2 ||
      seed < 0 ||
      seed > 2147483647
    ) {
      return NextResponse.json(
        { detail: [{ loc: ["body"], msg: "Parameter out of valid range." }] },
        { status: 422 },
      );
    }

    const result = runFullAnalysis(graph, {
      damping_factor: damping,
      perturbation_rate: pRate,
      num_variants: numVariants,
      top_k_fraction: topK,
      seed,
    });

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { detail: err instanceof Error ? err.message : "Analysis failed." },
      { status: 500 },
    );
  }
}
