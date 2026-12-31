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
  retryAfterSec?: number;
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

/** Normalize IPv4-mapped IPv6 before choosing a /24 or /64 prefix. Never stored raw. */
export function normalizePeerIp(raw: string): string {
  const ip = raw.trim().toLowerCase();
  const mapped = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mapped) return mapped[1]!;
  const dotted = ip.match(/^0:0:0:0:0:ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (dotted) return dotted[1]!;
  return ip;
}

/** Prefix only: IPv4 /24 or IPv6 /64. Never stored raw. */
export function ipPrefix(raw: string): { family: "p24" | "p64" | "anon"; prefix: string } {
  const ip = normalizePeerIp(raw);
  if (ip.includes(":")) {
    const parts = expandIpv6(ip);
    if (!parts) return { family: "anon", prefix: "anon" };
    return { family: "p64", prefix: `${parts.slice(0, 4).join(":")}::/64` };
  }
  const m = ip.match(/^(\d+)\.(\d+)\.(\d+)\.\d+$/);
  if (m) return { family: "p24", prefix: `${m[1]}.${m[2]}.${m[3]}.0/24` };
  return { family: "anon", prefix: "anon" };
}

function expandIpv6(ip: string): string[] | null {
  if (!ip.includes(":")) return null;
  const halves = ip.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  if (halves.length === 1 && head.length !== 8) return null;
  const missing = 8 - head.length - tail.length;
  if (missing < 0) return null;
  const parts = [
    ...head,
    ...Array.from({ length: halves.length === 2 ? missing : 0 }, () => "0"),
    ...tail,
  ];
  if (parts.length !== 8 || parts.some((part) => !/^[0-9a-f]{1,4}$/.test(part))) return null;
  return parts.map((part) => part.padStart(4, "0"));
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

function pruneAlbumHits(map: Map<string, number[]>, since: number) {
  for (const [key, times] of map) {
    const keep = times.filter((t) => t > since);
    if (keep.length === 0) map.delete(key);
    else if (keep.length !== times.length) map.set(key, keep);
  }
}

function albumTooMany(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const since = now - windowMs;
  pruneAlbumHits(hits, since);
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
  const prefix = ipPrefix(ip);
  const prefixKey = `album-leaf|${prefix.family}|${hashIp(prefix.prefix, pepper)}`;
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
