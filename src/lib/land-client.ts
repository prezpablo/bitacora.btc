import { buildLandIndex, isOnLand, type LandIndex } from "@/domain/land";

const WORLD = "/data/ne-110m-countries.json";
const UY = "/data/ne-uy-10m.json";

let pending: Promise<LandIndex> | null = null;
let ready: LandIndex | null = null;

async function fetchJson(url: string) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`land ${res.status}`);
  return (await res.json()) as unknown;
}

export function loadLandIndexClient(): Promise<LandIndex> {
  if (ready) return Promise.resolve(ready);
  if (!pending) {
    pending = Promise.all([fetchJson(WORLD), fetchJson(UY).catch(() => null)])
      .then(([world, uy]) => {
        ready = buildLandIndex(uy ? [world, uy] : [world]);
        return ready;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
}

export function pinOnLand(lat: number, lon: number, index: LandIndex | null) {
  if (!index) return null;
  return isOnLand(lat, lon, index);
}
