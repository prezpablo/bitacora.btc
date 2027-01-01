import { readFileSync } from "node:fs";
import { join } from "node:path";
import albumCards from "../content/aprender/album-cards-01-16.json" with { type: "json" };
import { publishedAlbumCatalog } from "../domain/album-catalog.ts";
import { parseAlbumKeyLog } from "../domain/album-keys.ts";
import { batchFileStem } from "../domain/album-publish.ts";
import { albumDisabledStatus, albumFeatureReady } from "./album-enabled.ts";
import { proofForLeaf } from "./album-batch.ts";
import { openAlbumSqlite } from "./album-store.ts";
import { parseLeafDigest, type AlbumHttpResult, type AlbumLeafInput } from "./album-leaf.ts";
import { sameOriginOk } from "./ots-stamp.ts";

const IMMUTABLE = "public, max-age=31536000, immutable";
const MUTABLE = "public, max-age=60";

function result(
  status: number,
  body: unknown,
  contentType: string,
  cacheControl: string,
): AlbumHttpResult {
  return { status, body, contentType, cacheControl };
}

function disabled(): AlbumHttpResult {
  return result(
    albumDisabledStatus(),
    { error: "unavailable" },
    "application/json; charset=utf-8",
    "no-store",
  );
}

export async function handleAlbumPublicGet(path: string): Promise<AlbumHttpResult> {
  if (!albumFeatureReady()) return disabled();
  const clean = path.replace(/^\/+/, "");

  if (clean === "catalog.json" || clean === "album/v1/catalog.json") {
    const phrases = new Map<string, { es: string; pt: string; en: string }>();
    for (const card of albumCards.cards) {
      phrases.set(card.id, {
        es: card.copy.es.phrase,
        pt: card.copy.pt.phrase,
        en: card.copy.en.phrase,
      });
    }
    return result(200, publishedAlbumCatalog(phrases), "application/json; charset=utf-8", MUTABLE);
  }

  if (clean === "keys.json" || clean === "album/v1/keys.json") {
    const raw = readFileSync(join(process.cwd(), "public", "album", "v1", "keys.json"), "utf8");
    parseAlbumKeyLog(JSON.parse(raw));
    return result(200, raw, "application/json; charset=utf-8", MUTABLE);
  }

  const manifest = clean.match(/^(?:album\/v1\/)?manifests\/(\d{6})\.json$/);
  if (manifest) {
    const batch = Number(manifest[1]);
    const row = openAlbumSqlite()
      .prepare("SELECT manifest_text FROM album_batches WHERE batch = ?")
      .get(batch);
    if (!row)
      return result(404, { error: "missing" }, "application/json; charset=utf-8", "no-store");
    return result(200, String(row.manifest_text), "application/json; charset=utf-8", IMMUTABLE);
  }

  const ots = clean.match(/^(?:album\/v1\/)?manifests\/(\d{6})\.json\.ots$/);
  if (ots) {
    const batch = Number(ots[1]);
    const row = openAlbumSqlite()
      .prepare("SELECT ots_pending, ots_upgraded, ots_status FROM album_batches WHERE batch = ?")
      .get(batch);
    if (!row)
      return result(404, { error: "missing" }, "application/json; charset=utf-8", "no-store");
    const blob = (row.ots_status === "upgraded" ? row.ots_upgraded : row.ots_pending) as
      Uint8Array | Buffer | null;
    if (!blob)
      return result(404, { error: "missing" }, "application/json; charset=utf-8", "no-store");
    const cache = row.ots_status === "upgraded" ? IMMUTABLE : "public, max-age=60";
    return result(200, Buffer.from(blob), "application/octet-stream", cache);
  }

  if (/^(?:album\/v1\/)?proofs\//.test(clean) || clean === "proof" || clean === "album/v1/proof") {
    return result(405, { error: "method" }, "application/json; charset=utf-8", "no-store");
  }

  const leaves = clean.match(/^(?:album\/v1\/)?leaves\/(\d{6})\.json$/);
  if (leaves) {
    const batch = Number(leaves[1]);
    const rows = openAlbumSqlite()
      .prepare("SELECT leaf_hash FROM album_leaves WHERE batch = ? ORDER BY leaf_hash ASC")
      .all(batch);
    if (rows.length === 0)
      return result(404, { error: "missing" }, "application/json; charset=utf-8", "no-store");
    return result(
      200,
      {
        v: 1,
        batch,
        digestsReceived: rows.length,
        leafHashes: rows.map((row) => String(row.leaf_hash)),
      },
      "application/json; charset=utf-8",
      IMMUTABLE,
    );
  }

  if (clean === "log.json" || clean === "album/v1/log.json") {
    const rows = openAlbumSqlite()
      .prepare("SELECT batch, manifest_hash, ots_status FROM album_batches ORDER BY batch ASC")
      .all();
    return result(
      200,
      {
        v: 1,
        batches: rows.map((row) => ({
          batch: Number(row.batch),
          file: `${batchFileStem(Number(row.batch))}.json`,
          manifestHash: String(row.manifest_hash),
          ots: String(row.ots_status),
        })),
      },
      "application/json; charset=utf-8",
      MUTABLE,
    );
  }

  return result(404, { error: "missing" }, "application/json; charset=utf-8", "no-store");
}

export async function handleAlbumProofLookup(input: AlbumLeafInput): Promise<AlbumHttpResult> {
  if (!albumFeatureReady()) return disabled();
  if (input.method !== "POST") {
    return result(405, { error: "method" }, "application/json; charset=utf-8", "no-store");
  }
  if (!sameOriginOk(input.url, input.headers)) {
    return result(403, { error: "origin" }, "application/json; charset=utf-8", "no-store");
  }
  const leafHash = parseLeafDigest(input.body);
  if (!leafHash)
    return result(400, { error: "body" }, "application/json; charset=utf-8", "no-store");
  const built = await proofForLeaf(leafHash);
  if (!built)
    return result(404, { error: "pending" }, "application/json; charset=utf-8", "no-store");
  return result(200, built, "application/json; charset=utf-8", "no-store");
}
