// 27 blocks arranged in a 3x3x3 grid (the "glass cube"), each with an idle
// grid position and a "decoded" cluster position/label. Positions are in
// local cube-space; CubeScene applies the group's own transform on top.
export interface BlockLayout {
  id: number;
  grid: [number, number, number];
  cluster: "confirmed" | "unclear" | "missing";
  clusterPos: [number, number, number];
}

const GRID_SPACING = 0.52;

// Kept clear of the left-side text column (the cube already lives right of
// center in its idle grid) — all three clusters stay right of local x ≈ 0.
const CLUSTER_CENTERS: Record<BlockLayout["cluster"], [number, number, number]> = {
  confirmed: [0.3, 1.0, 0],
  unclear: [0.3, -1.1, 0.3],
  missing: [2.2, -0.1, -0.3],
};

// Slices the cube into three bands along x so the split reads as a clean
// left/middle/right separation once it reassembles. Only x determines the
// group — every block in a given x-slice joins the same cluster, keeping
// the burst-then-regroup legible.
function clusterFor(i: number): BlockLayout["cluster"] {
  if (i === -1) return "confirmed";
  if (i === 0) return "unclear";
  return "missing";
}

export const BLOCKS: BlockLayout[] = [];
let id = 0;
for (let i = -1; i <= 1; i++) {
  for (let j = -1; j <= 1; j++) {
    for (let k = -1; k <= 1; k++) {
      const cluster = clusterFor(i);
      const center = CLUSTER_CENTERS[cluster];
      const spread = 0.34;
      // Deterministic pseudo-random offset within the cluster (no Math.random
      // so layout is stable across renders/SSR).
      const seed = (i + 2) * 9 + (j + 2) * 3 + (k + 2);
      const ox = (((seed * 37) % 7) / 7 - 0.5) * spread;
      const oy = (((seed * 53) % 7) / 7 - 0.5) * spread;
      const oz = (((seed * 71) % 7) / 7 - 0.5) * spread;
      BLOCKS.push({
        id: id++,
        grid: [i * GRID_SPACING, j * GRID_SPACING, k * GRID_SPACING],
        cluster,
        clusterPos: [center[0] + ox, center[1] + oy, center[2] + oz],
      });
    }
  }
}

export const CLUSTER_LABELS: Record<BlockLayout["cluster"], { title: string; words: string[] }> = {
  confirmed: { title: "Confirmed", words: ["website", "batch timings"] },
  unclear: { title: "Unclear", words: ["simple but attractive", "pay fees online"] },
  missing: { title: "Missing", words: ["budget", "hosting"] },
};

export const CLUSTER_SCREEN_POS: Record<BlockLayout["cluster"], [string, string]> = {
  confirmed: ["58%", "21%"],
  unclear: ["58%", "80%"],
  missing: ["86%", "50%"],
};
