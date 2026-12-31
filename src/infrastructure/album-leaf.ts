import { hashIp, resolveIpPepper } from "./ip-pepper.ts";
import { peerFromHeaders, tooManyMemory } from "./rate-limit.ts";
import { albumDisabledStatus, albumFeatureReady } from "./album-enabled.ts";
import { albumTx, openAlbumSqlite } from "./album-store.ts";
import { sameOriginOk, type HeaderLike } from "./ots-stamp.ts";

export const ALBUM_LEAF_BYTES = 32;
export const ALBUM_LEAF_IP_MAX = 30;
export const ALBUM_LEAF_GLOBAL_MAX = 3000;
export const ALBUM_LEAF_WINDOW_MS = 24 * 60 * 60_000;
export const ALBUM_LEAF_BODY_CAP = 2048;

export type AlbumLeafInput = {
  method: string;
  url: string;
  headers: HeaderLike;
  body: Uint8Array;
};

export type AlbumHttpResult = {
  status: number;
  body: unknown;
  contentType: string;
  cacheControl: string;
};

function json(status: number, body: unknown, cacheControl = "no-store"): AlbumHttpResult {
  return { status, body, contentType: "application/json; charset=utf-8", cacheControl };
}

function contentTypeOk(headers: HeaderLike): boolean {
  const raw = (headers.get("content-type") || "").split(";")[0]?.trim().toLowerCase();
  return raw === "application/octet-stream" || raw === "text/plain";
}

export function parseLeafDigest(body: Uint8Array): string | null {
  if (body.length === ALBUM_LEAF_BYTES) {
    return [...body].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  if (body.length === 64) {
    const text = new TextDecoder().decode(body);
    if (/^[0-9a-f]{64}$/.test(text)) return text;
  }
  return null;
}

export function handleAlbumLeafSubmit(input: AlbumLeafInput): AlbumHttpResult {
  if (!albumFeatureReady()) return json(albumDisabledStatus(), { error: "unavailable" });
  if (input.method !== "POST") return json(405, { error: "method" });
  if (!sameOriginOk(input.url, input.headers)) return json(403, { error: "origin" });
  if (!contentTypeOk(input.headers)) return json(400, { error: "body" });
  if (input.body.length > ALBUM_LEAF_BODY_CAP) return json(400, { error: "body" });
  const leafHash = parseLeafDigest(input.body);
  if (!leafHash) return json(400, { error: "body" });

  const ip = peerFromHeaders(input.headers);
  const ipKey = `album-leaf|${hashIp(ip, resolveIpPepper())}`;
  if (
    tooManyMemory(ipKey, ALBUM_LEAF_IP_MAX, ALBUM_LEAF_WINDOW_MS) ||
    tooManyMemory("album-leaf|global", ALBUM_LEAF_GLOBAL_MAX, ALBUM_LEAF_WINDOW_MS)
  ) {
    return json(429, { error: "rate" });
  }

  const existing = openAlbumSqlite()
    .prepare("SELECT leaf_hash, status, batch FROM album_leaves WHERE leaf_hash = ?")
    .get(leafHash);
  if (existing) {
    return json(200, {
      status: existing.status,
      leafHash,
      batch: existing.batch ?? null,
    });
  }
  albumTx((db) => {
    db.prepare("INSERT INTO album_leaves(leaf_hash, status, batch) VALUES(?, 'pending', NULL)").run(
      leafHash,
    );
  });
  return json(200, { status: "pending", leafHash });
}
