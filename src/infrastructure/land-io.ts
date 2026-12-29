import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLandIndex, isOnLand, type LandIndex } from "@/domain/land";
import { dataCandidates } from "./data-files";

const WORLD = "public/data/ne-110m-countries.json";
const UY = "public/data/ne-uy-10m.json";

let cache: LandIndex | null = null;

function readGeo(rel: string) {
  for (const file of dataCandidates(rel)) {
    try {
      const text = readFileSync(file, "utf8");
      if (text.trim()) return text;
    } catch {
      /* next */
    }
  }
  const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
  for (const file of [join(root, rel), join(root, rel.replace(/^public\//, "public/"))]) {
    try {
      const text = readFileSync(file, "utf8");
      if (text.trim()) return text;
    } catch {
      /* next */
    }
  }
  return "";
}

export function loadLandIndex(): LandIndex {
  if (cache) return cache;
  const world = readGeo(WORLD);
  const uy = readGeo(UY);
  const sources: unknown[] = [];
  if (world) sources.push(JSON.parse(world) as unknown);
  if (uy) sources.push(JSON.parse(uy) as unknown);
  cache = buildLandIndex(sources);
  return cache;
}

export function listingOnLand(lat: number, lon: number) {
  return isOnLand(lat, lon, loadLandIndex());
}

export function clearLandIndexCache() {
  cache = null;
}
