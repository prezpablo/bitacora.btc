import { randomBytes } from "node:crypto";
import { bytesToHex } from "../domain/album-canonical.ts";
import {
  canonicalIssuedCardBytes,
  cardSigInput,
  parseAlbumIssueRequest,
  parseJsonObjectNoDupes,
} from "../domain/album-card.ts";
import { catalogEntryForIssue, issuedCardFromCatalog } from "../domain/album-catalog.ts";
import { hashIp, resolveIpPepper } from "./ip-pepper.ts";
import { peerFromHeaders } from "./rate-limit.ts";
import { albumDisabledStatus, albumFeatureReady } from "./album-enabled.ts";
import { ipPrefix, type AlbumHttpResult } from "./album-leaf.ts";
import { assertAlbumCardSignerReady, signAlbumHex } from "./album-sign.ts";
import { sameOriginOk, type HeaderLike } from "./ots-stamp.ts";

export const ALBUM_CARD_BODY_CAP = 256;
export const ALBUM_CARD_IP_MAX = 20;
export const ALBUM_CARD_PREFIX_MAX = 60;
export const ALBUM_CARD_GLOBAL_MAX = 3000;
export const ALBUM_CARD_WINDOW_MS = 24 * 60 * 60_000;

const hits = new Map<string, number[]>();
let issuedCount = 0;

export type AlbumCardIssueInput = {
  method: string;
  url: string;
  headers: HeaderLike;
  body: Uint8Array;
  now?: Date;
  nonce?: string;
};

function json(status: number, body: unknown, retryAfterSec?: number): AlbumHttpResult {
  return {
    status,
    body,
    contentType: "application/json; charset=utf-8",
    cacheControl: "no-store",
    retryAfterSec,
  };
}

export function albumCardContentTypeOk(headers: HeaderLike): boolean {
  const raw = headers.get("content-type");
  if (!raw) return false;
  const parts = raw.split(";").map((part) => part.trim().toLowerCase());
  if (parts[0] !== "application/json") return false;
  if (parts.length === 1) return true;
  return parts.length === 2 && parts[1] === "charset=utf-8";
}

function pruneAlbumCardHits(since: number) {
  for (const [key, times] of hits) {
    const keep = times.filter((t) => t > since);
    if (keep.length === 0) hits.delete(key);
    else if (keep.length !== times.length) hits.set(key, keep);
  }
}

function albumCardTooMany(key: string, max: number): boolean {
  const now = Date.now();
  const since = now - ALBUM_CARD_WINDOW_MS;
  pruneAlbumCardHits(since);
  const arr = (hits.get(key) || []).filter((t) => t > since);
  if (arr.length >= max) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  return false;
}

/**
 * Global ceiling is a sliding window, not a day-long lockout.
 * When it is full, only this request is refused, with Retry-After until the
 * oldest hit leaves the window. Per-IP and per-prefix limits still apply first,
 * so one actor cannot fill the ceiling alone.
 */
function albumCardGlobalRetryAfter(): number | null {
  const now = Date.now();
  const since = now - ALBUM_CARD_WINDOW_MS;
  pruneAlbumCardHits(since);
  const arr = (hits.get("album-card|global") || []).filter((t) => t > since);
  if (arr.length < ALBUM_CARD_GLOBAL_MAX) {
    arr.push(now);
    hits.set("album-card|global", arr);
    return null;
  }
  hits.set("album-card|global", arr);
  const oldest = Math.min(...arr);
  return Math.max(1, Math.ceil((oldest + ALBUM_CARD_WINDOW_MS - now) / 1000));
}

/** Test helper: fill the global sliding window without issuing cards. */
export function seedAlbumCardGlobalHitsForTests(count: number, at = Date.now()) {
  hits.set(
    "album-card|global",
    Array.from({ length: count }, () => at),
  );
}

export function resetAlbumCardIssueMemory() {
  hits.clear();
  issuedCount = 0;
}

/** One aggregate counter. No per-card, per-kind or per-day breakdown. */
export function albumIssuedCount(): number {
  return issuedCount;
}

function utcDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

export async function handleAlbumCardIssue(input: AlbumCardIssueInput): Promise<AlbumHttpResult> {
  if (!albumFeatureReady()) return json(albumDisabledStatus(), { error: "unavailable" });
  if (input.method !== "POST") return json(405, { error: "method" });
  if (!sameOriginOk(input.url, input.headers)) return json(403, { error: "origin" });
  if (!albumCardContentTypeOk(input.headers)) return json(415, { error: "type" });
  if (input.body.length === 0 || input.body.length > ALBUM_CARD_BODY_CAP) {
    return json(413, { error: "body" });
  }

  const ip = peerFromHeaders(input.headers);
  const pepper = resolveIpPepper();
  const prefix = ipPrefix(ip);
  if (
    albumCardTooMany(`album-card|ip|${hashIp(ip, pepper)}`, ALBUM_CARD_IP_MAX) ||
    albumCardTooMany(
      `album-card|${prefix.family}|${hashIp(prefix.prefix, pepper)}`,
      ALBUM_CARD_PREFIX_MAX,
    )
  ) {
    return json(429, { error: "rate" });
  }
  const retryAfterSec = albumCardGlobalRetryAfter();
  if (retryAfterSec !== null) return json(429, { error: "rate" }, retryAfterSec);

  let request;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(input.body);
    request = parseAlbumIssueRequest(parseJsonObjectNoDupes(text));
  } catch {
    return json(400, { error: "body" });
  }

  const entry = catalogEntryForIssue(request.cardId, request.kind);
  if (!entry) return json(400, { error: "body" });

  const issuedDay = utcDay(input.now ?? new Date());
  let keyId: string;
  try {
    keyId = await assertAlbumCardSignerReady(issuedDay);
  } catch {
    return json(503, { error: "unavailable" });
  }

  const nonce = input.nonce ?? bytesToHex(randomBytes(16));
  const card = issuedCardFromCatalog(entry, nonce, issuedDay, keyId);
  const cardBytes = canonicalIssuedCardBytes(card);
  const sig = signAlbumHex(cardSigInput(cardBytes));
  issuedCount += 1;
  return json(200, { card, sig, keyId });
}
