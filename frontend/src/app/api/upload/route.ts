import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  buildGraphFromCsvText,
  GraphValidationError,
  MAX_FILE_SIZE_BYTES,
  toGraphStatsAndData,
} from "@/lib/robustgene-engine";
import { serverGraphStore } from "@/lib/server-store";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { detail: "Missing required CSV file field." },
        { status: 400 },
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { detail: "File exceeds the 5 MB upload limit." },
        { status: 413 },
      );
    }

    const text = await file.text();
    const graph = buildGraphFromCsvText(text);
    const datasetId = randomUUID().replace(/-/g, "");
    serverGraphStore.set(datasetId, graph);
    const { stats, graph_data } = toGraphStatsAndData(graph);

    return NextResponse.json({
      status: "success",
      dataset_id: datasetId,
      filename: file.name || "network.csv",
      stats,
      graph_data,
    });
  } catch (err) {
    if (err instanceof GraphValidationError) {
      return NextResponse.json({ detail: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { detail: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 },
    );
  }
}
