/** Cosmetic variant from leaf hash plus a future Bitcoin anchor block hash. */
import {
  bytesToHex,
  concatBytes,
  hexToBytes,
  sha256Bytes,
  taggedBytes,
} from "./album-canonical.ts";

export const VARIANT_TAG = "bitacora/variant/v1";
export const VARIANT_TAG_BYTES = 19;

export type AlbumRarityTier = {
  id: string;
  weight: number;
};

export type AlbumRarityTable = {
  v: 1;
  id: string;
  tiers: AlbumRarityTier[];
};

export type AlbumVariant = {
  digest: string;
  x: number;
  tier: string;
  bounds: number[];
};

/**
 * SPEC example table. Weights are a spec example pending Pablo's decision.
 * They stay cosmetic and are not a published prize chance.
 */
export const ALBUM_RARITY_V1: AlbumRarityTable = {
  v: 1,
  id: "rarity-v1",
  tiers: [
    { id: "comun", weight: 7000 },
    { id: "brillo", weight: 2000 },
    { id: "marco", weight: 800 },
    { id: "sello-dorado", weight: 200 },
  ],
};

export function parseRarityTable(value: unknown): AlbumRarityTable {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("rarity");
  const record = value as Record<string, unknown>;
  if (record.v !== 1) throw new Error("v");
  if (typeof record.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(record.id)) throw new Error("id");
  if (!Array.isArray(record.tiers) || record.tiers.length < 1) throw new Error("tiers");
  const tiers: AlbumRarityTier[] = record.tiers.map((tier) => {
    if (tier === null || typeof tier !== "object" || Array.isArray(tier)) throw new Error("tiers");
    const row = tier as Record<string, unknown>;
    if (typeof row.id !== "string" || !/^[a-z0-9-]{1,40}$/.test(row.id)) throw new Error("tier");
    if (typeof row.weight !== "number" || !Number.isInteger(row.weight) || row.weight < 1)
      throw new Error("weight");
    return { id: row.id, weight: row.weight };
  });
  const total = tiers.reduce((sum, tier) => sum + tier.weight, 0);
  if (total > 2 ** 20) throw new Error("weight");
  return { v: 1, id: record.id, tiers };
}

export function rarityBounds(table: AlbumRarityTable): number[] {
  const parsed = parseRarityTable(table);
  const total = parsed.tiers.reduce((sum, tier) => sum + tier.weight, 0);
  const bounds: number[] = [];
  let cum = 0;
  for (let i = 0; i < parsed.tiers.length; i++) {
    cum += parsed.tiers[i]!.weight;
    if (i === parsed.tiers.length - 1) bounds.push(2 ** 32);
    else bounds.push(Number((BigInt(cum) * 2n ** 32n) / BigInt(total)));
  }
  return bounds;
}

export function tierForX(x: number, table: AlbumRarityTable): string {
  if (!Number.isInteger(x) || x < 0 || x > 0xffffffff) throw new Error("x");
  const parsed = parseRarityTable(table);
  const bounds = rarityBounds(parsed);
  const index = bounds.findIndex((bound) => x < bound);
  if (index < 0) throw new Error("tier");
  return parsed.tiers[index]!.id;
}

export function displayHashToInternal(displayHex: string): Uint8Array {
  const bytes = hexToBytes(displayHex);
  if (bytes.length !== 32) throw new Error("blockHash");
  return bytes.reverse();
}

export async function deriveAlbumVariant(
  leafHash: Uint8Array,
  anchorDisplayHex: string,
  table: AlbumRarityTable = ALBUM_RARITY_V1,
): Promise<AlbumVariant> {
  if (leafHash.length !== 32) throw new Error("leafHash");
  const internal = displayHashToInternal(anchorDisplayHex);
  const digest = await sha256Bytes(concatBytes(taggedBytes(VARIANT_TAG, leafHash), internal));
  const x = new DataView(digest.buffer, digest.byteOffset, 4).getUint32(0, false);
  const parsed = parseRarityTable(table);
  return {
    digest: bytesToHex(digest),
    x,
    tier: tierForX(x, parsed),
    bounds: rarityBounds(parsed),
  };
}
