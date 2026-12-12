import type { InternalGraph } from "./robustgene-engine";

const globalForStore = globalThis as unknown as {
  __robustgeneStore?: Map<string, InternalGraph>;
};

export const serverGraphStore: Map<string, InternalGraph> =
  globalForStore.__robustgeneStore ?? new Map<string, InternalGraph>();

if (!globalForStore.__robustgeneStore) {
  globalForStore.__robustgeneStore = serverGraphStore;
}
