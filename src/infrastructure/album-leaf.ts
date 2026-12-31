import { hashIp, resolveIpPepper } from "./ip-pepper.ts";
import { peerFromHeaders } from "./rate-limit.ts";
import { albumDisabledStatus, albumFeatureReady } from "./album-enabled.ts";
import { montevideoDay } from "./album-time.ts";
import { albumTx, openAlbumSqlite } from "./album-store.ts";
import { sameOriginOk, type HeaderLike } from "./ots-stamp.ts";

export const ALBUM_LEAF_BYTES = 32;
export const ALBUM_LEAF_IP_MAX = 30;
export const ALBUM_LEAF_PREFIX_MAX = 120;
export const ALBUM_LEAF_GLOBAL_MAX = 3000;
export const ALBUM_LEAF_WINDOW_MS = 24 * 60 * 60_000;
export const ALBUM_LEAF_BODY_CAP = 64;

const hits = new Map<string, number[]>();

export type AlbumLeafInput = {
  method: string;
  url: string;
  headers: HeaderLike;
  body: Uint8Array;
  now?: Date;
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

/** Prefix only: IPv4 /24 or IPv6 /64. Never stored raw. */
export function ipPrefix(raw: string): string {
  const ip = raw.trim().toLowerCase();
  if (ip.includes(":")) {
    const parts = ip.split(":").filter(Boolean);
    return `${parts.slice(0, 4).join(":")}::/64`;
  }
  const m = ip.match(/^(\d+)\.(\d+)\.(\d+)\.\d+$/);
  if (m) return `${m[1]}.${m[2]}.${m[3]}.0/24`;
  return "anon";
}

function nextMontevideoDay(day: string): string {
  const utc = new Date(`${day}T03:00:00Z`);
  utc.setUTCDate(utc.getUTCDate() + 1);
  return montevideoDay(utc);
}

function dailyDigestCount(day: string): number {
  const row = openAlbumSqlite()
    .prepare("SELECT COUNT(*) AS n FROM album_leaves WHERE received_day = ?")
    .get(day);
  return Number(row?.n ?? 0);
}

function albumTooMany(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const since = now - windowMs;
  const arr = (hits.get(key) || []).filter((t) => t > since);
  if (arr.length >= max) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  return false;
}

export function resetAlbumRateLimitMemory() {
  hits.clear();
}

export function handleAlbumLeafSubmit(input: AlbumLeafInput): AlbumHttpResult {
  if (!albumFeatureReady()) return json(albumDisabledStatus(), { error: "unavailable" });
  if (input.method !== "POST") return json(405, { error: "method" });
  if (!sameOriginOk(input.url, input.headers)) return json(403, { error: "origin" });
  if (!contentTypeOk(input.headers)) return json(400, { error: "body" });
  if (input.body.length > ALBUM_LEAF_BODY_CAP) return json(400, { error: "body" });
  const leafHash = parseLeafDigest(input.body);
  if (!leafHash) return json(400, { error: "body" });

  const existing = openAlbumSqlite()
    .prepare("SELECT leaf_hash FROM album_leaves WHERE leaf_hash = ?")
    .get(leafHash);
  if (existing) return json(409, { error: "duplicate" });

  const ip = peerFromHeaders(input.headers);
  const pepper = resolveIpPepper();
  const ipKey = `album-leaf|${hashIp(ip, pepper)}`;
  const prefixKey = `album-leaf|p|${hashIp(ipPrefix(ip), pepper)}`;
  if (
    albumTooMany(ipKey, ALBUM_LEAF_IP_MAX, ALBUM_LEAF_WINDOW_MS) ||
    albumTooMany(prefixKey, ALBUM_LEAF_PREFIX_MAX, ALBUM_LEAF_WINDOW_MS)
  ) {
    return json(429, { error: "rate" });
  }

  const today = montevideoDay(input.now ?? new Date());
  const spilled = dailyDigestCount(today) >= ALBUM_LEAF_GLOBAL_MAX;
  const receivedDay = spilled ? nextMontevideoDay(today) : today;
  let inserted = false;
  albumTx((db) => {
    db.prepare(
      "INSERT OR IGNORE INTO album_leaves(leaf_hash, received_day, status, batch) VALUES(?, ?, 'pending', NULL)",
    ).run(leafHash, receivedDay);
    const row = db.prepare("SELECT changes() AS n").get();
    inserted = Number(row?.n ?? 0) > 0;
  });
  if (!inserted) return json(409, { error: "duplicate" });
  return json(200, { status: "pending", leafHash, receivedDay, spilled });
}
