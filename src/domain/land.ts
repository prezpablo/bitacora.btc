/** Land vs open water. Uses Natural Earth polygons already shipped with the map. */

export const LAND_BUFFER_KM = 12;

type Ring = number[][];
type Poly = Ring[];

export type LandPoly = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  rings: Poly;
};

export type LandIndex = { polys: LandPoly[] };

type Geom = { type?: string; coordinates?: unknown };
type Feat = { type?: string; geometry?: Geom; features?: Feat[] };

function asRing(raw: unknown): Ring {
  if (!Array.isArray(raw)) return [];
  const ring: Ring = [];
  for (const p of raw) {
    if (!Array.isArray(p) || p.length < 2) continue;
    const lon = Number(p[0]);
    const lat = Number(p[1]);
    if (Number.isFinite(lon) && Number.isFinite(lat)) ring.push([lon, lat]);
  }
  return ring;
}

function ringsOf(geom: Geom | undefined): Poly[] {
  const t = geom?.type;
  const c = geom?.coordinates;
  if (t === "Polygon" && Array.isArray(c)) return [c.map(asRing).filter((r) => r.length >= 4)];
  if (t === "MultiPolygon" && Array.isArray(c)) {
    return c
      .filter((poly): poly is unknown[] => Array.isArray(poly))
      .map((poly) => poly.map(asRing).filter((r) => r.length >= 4));
  }
  return [];
}

function collectGeoms(raw: unknown, out: Geom[]) {
  if (!raw || typeof raw !== "object") return;
  const node = raw as Feat;
  if (node.type === "FeatureCollection" && Array.isArray(node.features)) {
    for (const f of node.features) collectGeoms(f, out);
    return;
  }
  if (node.type === "Feature" && node.geometry) {
    out.push(node.geometry);
    return;
  }
  if (node.type === "Polygon" || node.type === "MultiPolygon") out.push(node as Geom);
}

function pip(lon: number, lat: number, ring: Ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i]![0]!;
    const yi = ring[i]![1]!;
    const xj = ring[j]![0]!;
    const yj = ring[j]![1]!;
    const hit = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (hit) inside = !inside;
  }
  return inside;
}

function inPoly(lon: number, lat: number, poly: LandPoly) {
  const outer = poly.rings[0];
  if (!outer || !pip(lon, lat, outer)) return false;
  for (let i = 1; i < poly.rings.length; i++) if (pip(lon, lat, poly.rings[i]!)) return false;
  return true;
}

function kmPerDeg(lat: number) {
  const c = Math.cos((lat * Math.PI) / 180);
  return { x: 111.32 * Math.max(0.2, Math.abs(c)), y: 110.574 };
}

function distKmToSeg(lat: number, lon: number, a: number[], b: number[]) {
  const scale = kmPerDeg(lat);
  const ax = (a[0]! - lon) * scale.x;
  const ay = (a[1]! - lat) * scale.y;
  const bx = (b[0]! - lon) * scale.x;
  const by = (b[1]! - lat) * scale.y;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? -(ax * dx + ay * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(ax + t * dx, ay + t * dy);
}

function distKmToPoly(lat: number, lon: number, poly: LandPoly) {
  let best = Infinity;
  for (const ring of poly.rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const d = distKmToSeg(lat, lon, ring[j]!, ring[i]!);
      if (d < best) best = d;
    }
  }
  return best;
}

function bboxOf(rings: Poly): Omit<LandPoly, "rings"> {
  let minX = 180;
  let maxX = -180;
  let minY = 90;
  let maxY = -90;
  for (const ring of rings) {
    for (const p of ring) {
      minX = Math.min(minX, p[0]!);
      maxX = Math.max(maxX, p[0]!);
      minY = Math.min(minY, p[1]!);
      maxY = Math.max(maxY, p[1]!);
    }
  }
  return { minX, minY, maxX, maxY };
}

/** Build a land index from GeoJSON already in the repo (110m countries, UY 10m patch). */
export function buildLandIndex(sources: unknown[]): LandIndex {
  const geoms: Geom[] = [];
  for (const src of sources) collectGeoms(src, geoms);
  const polys: LandPoly[] = [];
  for (const geom of geoms) {
    for (const rings of ringsOf(geom)) {
      if (!rings[0]?.length) continue;
      polys.push({ ...bboxOf(rings), rings });
    }
  }
  return { polys };
}

function finitePin(lat: number, lon: number) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
}

/**
 * True when the pin sits on land or within `bufferKm` of a coast.
 * Open ocean stays false. Empty index is treated as water.
 */
export function isOnLand(
  lat: number,
  lon: number,
  index: LandIndex,
  bufferKm = LAND_BUFFER_KM,
): boolean {
  if (!finitePin(lat, lon) || !index.polys.length) return false;
  const scale = kmPerDeg(lat);
  const padX = bufferKm / scale.x;
  const padY = bufferKm / scale.y;
  for (const poly of index.polys) {
    if (
      lon < poly.minX - padX ||
      lon > poly.maxX + padX ||
      lat < poly.minY - padY ||
      lat > poly.maxY + padY
    ) {
      continue;
    }
    if (inPoly(lon, lat, poly)) return true;
    if (distKmToPoly(lat, lon, poly) <= bufferKm) return true;
  }
  return false;
}
