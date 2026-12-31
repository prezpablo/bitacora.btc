import assert from "node:assert/strict";
import { createHash, generateKeyPairSync } from "node:crypto";
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { catalogArtForCard, catalogArtForIllustration } from "../domain/album-catalog.ts";
import { ALBUM_SCHEMA_HASH, parseAlbumManifest } from "../domain/album-manifest.ts";
import { publishedManifestText } from "../domain/album-publish.ts";
import { closeAlbumBatch, montevideoCloseAt, proofForLeaf } from "./album-batch.ts";
import {
  ALBUM_CARD_GLOBAL_MAX,
  ALBUM_CARD_IP_MAX,
  handleAlbumCardIssue,
  resetAlbumCardIssueMemory,
  seedAlbumCardGlobalHitsForTests,
} from "./album-card-issue.ts";
import { albumBatchConflict } from "./album-batch.ts";
import { fetchAgreedBlockHash } from "./album-explorer.ts";
import {
  handleAlbumLeafSubmit,
  ALBUM_LEAF_IP_MAX,
  resetAlbumRateLimitMemory,
} from "./album-leaf.ts";
import { handleAlbumProofLookup, handleAlbumPublicGet } from "./album-public.ts";
import { resetAlbumSqliteForTests } from "./album-store.ts";

function headers(init: Record<string, string>) {
  return {
    get(name: string) {
      const key = Object.keys(init).find((k) => k.toLowerCase() === name.toLowerCase());
      return key ? init[key]! : null;
    },
  };
}

function base(extra: Record<string, string> = {}) {
  return headers({
    host: "bitacorabtc.org",
    origin: "https://bitacorabtc.org",
    "content-type": "application/octet-stream",
    "x-forwarded-for": "203.0.113.40",
    ...extra,
  });
}

function enableAlbum() {
  const dir = mkdtempSync(join(tmpdir(), "album-"));
  const keyPath = join(dir, "album-TEST-ONLY.pem");
  const keysPath = join(dir, "keys.json");
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  writeFileSync(keyPath, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  chmodSync(keyPath, 0o600);
  const der = publicKey.export({ type: "spki", format: "der" });
  const raw = der.subarray(der.length - 32);
  const keyId = createHash("sha256").update(raw).digest("hex").slice(0, 16);
  writeFileSync(
    keysPath,
    JSON.stringify({
      v: 1,
      keys: [
        {
          keyId,
          publicKey: Buffer.from(raw).toString("hex"),
          validFromBatch: 1,
          validToBatch: null,
          validFromDay: "2020-01-01",
          validToDay: null,
          status: "active",
        },
      ],
      transitions: [],
      revocations: [],
    }),
  );
  process.env.BITACORA_ALBUM_ENABLED = "1";
  process.env.BITACORA_ALBUM_KEY_FILE = keyPath;
  process.env.BITACORA_ALBUM_KEYS_FILE = keysPath;
  process.env.BITACORA_ALBUM_SQLITE = join(dir, "album.sqlite");
  process.env.NODE_ENV = "test";
  resetAlbumSqliteForTests();
  resetAlbumRateLimitMemory();
  resetAlbumCardIssueMemory();
  return dir;
}

function disableAlbum() {
  delete process.env.BITACORA_ALBUM_ENABLED;
  delete process.env.BITACORA_ALBUM_KEY_FILE;
  delete process.env.BITACORA_ALBUM_KEYS_FILE;
  delete process.env.BITACORA_ALBUM_SQLITE;
  resetAlbumSqliteForTests();
}

const digest = new Uint8Array(32).fill(9);

test("album routes stay disabled without the flag and key", async () => {
  disableAlbum();
  const post = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: digest,
  });
  assert.equal(post.status, 404);
  const get = await handleAlbumPublicGet("/album/v1/log.json");
  assert.equal(get.status, 404);
  const closed = await closeAlbumBatch();
  assert.equal(closed.ok, true);
  if (closed.ok) assert.equal(closed.skipped, true);
});

test("flag without a readable key returns 503", () => {
  disableAlbum();
  process.env.BITACORA_ALBUM_ENABLED = "1";
  process.env.BITACORA_ALBUM_KEY_FILE = "/tmp/bitacora-album-missing-TEST-ONLY.key";
  const post = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: digest,
  });
  assert.equal(post.status, 503);
  disableAlbum();
});

test("leaf body must be 32 bytes or 64 hex", () => {
  enableAlbum();
  const bad = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: new Uint8Array(31),
  });
  assert.equal(bad.status, 400);
  const jsonBody = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base({ "content-type": "application/json" }),
    body: digest,
  });
  assert.equal(jsonBody.status, 400);
  const hex = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base({ "content-type": "text/plain" }),
    body: new TextEncoder().encode("ab".repeat(32)),
  });
  assert.equal(hex.status, 200);
  const dup = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base({ "content-type": "text/plain", "x-forwarded-for": "203.0.113.41" }),
    body: new TextEncoder().encode("ab".repeat(32)),
  });
  assert.equal(dup.status, 409);
  disableAlbum();
});

test("leaf rate limit is 30 per IP", () => {
  enableAlbum();
  for (let i = 0; i < ALBUM_LEAF_IP_MAX; i++) {
    const body = new Uint8Array(32).fill(i + 1);
    const ok = handleAlbumLeafSubmit({
      method: "POST",
      url: "https://bitacorabtc.org/album/v1/leaf",
      headers: base(),
      body,
    });
    assert.equal(ok.status, 200);
  }
  const limited = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: new Uint8Array(32).fill(99),
  });
  assert.equal(limited.status, 429);
  disableAlbum();
});

test("leaf submit never logs the digest", () => {
  enableAlbum();
  const spies = ["log", "info", "warn", "error", "debug"] as const;
  const calls: string[] = [];
  const original = Object.fromEntries(spies.map((name) => [name, console[name]]));
  for (const name of spies) {
    console[name] = ((..._args: unknown[]) => {
      calls.push(name);
    }) as typeof console.log;
  }
  try {
    handleAlbumLeafSubmit({
      method: "POST",
      url: "https://bitacorabtc.org/album/v1/leaf",
      headers: base(),
      body: digest,
    });
  } finally {
    for (const name of spies) console[name] = original[name] as typeof console.log;
  }
  assert.deepEqual(calls, []);
  const src = readFileSync(new URL("./album-leaf.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /console\./);
  assert.match(src, /albumTooMany/);
  assert.doesNotMatch(src, /tooManyMemory/);
  disableAlbum();
});

test("batch close chains, signs, stamps and serves proofs with cache headers", async () => {
  enableAlbum();
  handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: digest,
    now: new Date("2027-01-01T15:00:00Z"),
  });
  handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base({ "x-forwarded-for": "203.0.113.41" }),
    body: new Uint8Array(32).fill(3),
    now: new Date("2027-01-01T15:00:00Z"),
  });
  const pendingStamp = Uint8Array.from(
    Buffer.from(
      "0083dfe30d2ef90c8e222168747470733a2f2f612e706f6f6c2e6f70656e74696d657374616d70732e6f7267",
      "hex",
    ),
  );
  const fetchImpl: typeof fetch = async () => new Response(pendingStamp, { status: 200 });
  const closed = await closeAlbumBatch({ fetchImpl, now: new Date("2027-01-02T03:00:00Z") });
  assert.equal(closed.ok, true);
  if (!closed.ok || closed.skipped) throw new Error("close");
  assert.equal(closed.batch, 1);
  assert.equal(closed.count, 2);
  const manifest = await handleAlbumPublicGet("/album/v1/manifests/000001.json");
  assert.equal(manifest.status, 200);
  assert.equal(manifest.cacheControl, "public, max-age=31536000, immutable");
  const text = String(manifest.body);
  assert.match(
    text,
    /"schemaHash":"34271d67eaecbf1ee615d5668f9aad442858b8c537d522a7701774de37366977"/,
  );
  assert.equal(text.endsWith("\n"), true);
  const parsed = JSON.parse(text) as { manifest: unknown; signature: string };
  parseAlbumManifest(parsed.manifest);
  assert.equal(publishedManifestText(parsed.manifest, parsed.signature), text);
  const proof = await proofForLeaf("09".repeat(32));
  assert.ok(proof);
  const proofGet = await handleAlbumPublicGet(`/album/v1/proofs/${"09".repeat(32)}.json`);
  assert.equal(proofGet.status, 405);
  const proofPost = await handleAlbumProofLookup({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/proof",
    headers: base(),
    body: digest,
  });
  assert.equal(proofPost.status, 200);
  assert.equal(proofPost.cacheControl, "no-store");
  const pending = await handleAlbumProofLookup({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/proof",
    headers: base(),
    body: new Uint8Array(32).fill(7),
  });
  assert.equal(pending.status, 404);
  assert.equal(pending.cacheControl, "no-store");
  const ots = await handleAlbumPublicGet("/album/v1/manifests/000001.json.ots");
  assert.equal(ots.status, 200);
  assert.equal(ots.cacheControl, "public, max-age=60");
  const log = await handleAlbumPublicGet("/album/v1/log.json");
  assert.equal(log.cacheControl, "public, max-age=60");
  disableAlbum();
});

test("catalog rejects unknown card ids and illustration hashes", () => {
  assert.equal(catalogArtForCard("c01").license, "CC BY-NC-SA 4.0");
  assert.throws(() => catalogArtForCard("c99"), /cardId/);
  assert.throws(() => catalogArtForIllustration("11".repeat(32)), /illustrationSha256/);
});

test("manifest parser rejects a schemaHash other than ALBUM_SCHEMA_HASH", () => {
  assert.throws(
    () =>
      parseAlbumManifest({
        v: 1,
        site: "bitacorabtc.org",
        batch: 1,
        prevManifestHash: "00".repeat(32),
        root: "11".repeat(32),
        count: 1,
        closedAt: "2027-01-01T03:00:00Z",
        keyId: "18a5600b8d26c56d",
        schemaHash: "00".repeat(32),
      }),
    /schemaHash/,
  );
  assert.equal(
    ALBUM_SCHEMA_HASH,
    "34271d67eaecbf1ee615d5668f9aad442858b8c537d522a7701774de37366977",
  );
});

test("explorer helper returns a hash only when both hosts agree", async () => {
  const hash = "aa".repeat(32);
  const agree: typeof fetch = async () => new Response(hash, { status: 200 });
  assert.equal(await fetchAgreedBlockHash(100, agree), hash);
  const disagree: typeof fetch = async (url) =>
    new Response(String(url).includes("mempool") ? hash : "bb".repeat(32), { status: 200 });
  assert.equal(await fetchAgreedBlockHash(100, disagree), null);
});

test("Montevideo close stamp is 03:00 UTC", () => {
  assert.equal(montevideoCloseAt(new Date("2027-01-02T03:10:00Z")), "2027-01-02T03:00:00Z");
});

test("key file must be a private regular Ed25519 file", () => {
  disableAlbum();
  process.env.BITACORA_ALBUM_ENABLED = "1";
  const dir = mkdtempSync(join(tmpdir(), "album-key-"));
  const bad = join(dir, "rsa.pem");
  const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  writeFileSync(bad, privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  process.env.BITACORA_ALBUM_KEY_FILE = bad;
  const post = handleAlbumLeafSubmit({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/leaf",
    headers: base(),
    body: digest,
  });
  assert.equal(post.status, 503);
  disableAlbum();
});

test("revoked keys fail closed", async () => {
  const { keyForBatch, parseAlbumKeyLog } = await import("../domain/album-keys.ts");
  const log = parseAlbumKeyLog({
    v: 1,
    keys: [
      {
        keyId: "18a5600b8d26c56d",
        publicKey: "11".repeat(32),
        validFromBatch: 1,
        validToBatch: null,
        validFromDay: "2020-01-01",
        validToDay: null,
        status: "revoked",
      },
    ],
    transitions: [],
    revocations: [],
  });
  assert.equal(keyForBatch(log, "18a5600b8d26c56d", 1), null);
  assert.throws(
    () =>
      parseAlbumKeyLog({
        v: 1,
        keys: [],
        transitions: [{ transition: {}, oldSignature: "00", newSignature: "00" }],
        revocations: [],
      }),
    /unimplemented/,
  );
});

function cardHeaders(extra: Record<string, string> = {}) {
  return headers({
    host: "bitacorabtc.org",
    origin: "https://bitacorabtc.org",
    "content-type": "application/json",
    "x-forwarded-for": "203.0.113.80",
    ...extra,
  });
}

function cardBody(value: unknown) {
  return new TextEncoder().encode(JSON.stringify(value));
}

test("card issuance stays disabled and signs only catalog fields", async () => {
  disableAlbum();
  const off = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders(),
    body: cardBody({ cardId: "c01", kind: "card" }),
  });
  assert.equal(off.status, 404);

  enableAlbum();
  const issued = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders(),
    body: cardBody({ cardId: "c01", kind: "card" }),
    now: new Date("2027-01-01T15:04:05Z"),
    nonce: "a0a1a2a3a4a5a6a7a8a9aaabacadaeaf",
  });
  assert.equal(issued.status, 200);
  assert.equal(issued.cacheControl, "no-store");
  const body = issued.body as {
    card: Record<string, unknown>;
    sig: string;
    keyId: string;
  };
  assert.equal(body.card.cardId, "c01");
  assert.equal(body.card.kind, "card");
  assert.equal(body.card.issuedDay, "2027-01-01");
  assert.equal(body.card.nonce, "a0a1a2a3a4a5a6a7a8a9aaabacadaeaf");
  assert.equal(body.keyId, body.card.keyId);
  assert.equal(body.sig.length, 128);
  assert.equal("lang" in body.card, false);
  assert.equal("phrase" in body.card, false);
  assert.equal("serial" in body.card, false);
  assert.equal(
    body.card.illustrationSha256,
    "a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61",
  );

  const extra = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "203.0.113.81" }),
    body: cardBody({ cardId: "c01", kind: "card", lang: "es" }),
  });
  assert.equal(extra.status, 400);
  const mismatch = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "203.0.113.82" }),
    body: cardBody({ cardId: "c01", kind: "country" }),
  });
  assert.equal(mismatch.status, 400);
  const unpublished = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "203.0.113.83" }),
    body: cardBody({ cardId: "p-uy", kind: "country" }),
  });
  assert.equal(unpublished.status, 400);
  const locked = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "203.0.113.85" }),
    body: cardBody({ cardId: "c17", kind: "card" }),
  });
  assert.equal(locked.status, 400);
  const wrongType = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "content-type": "text/plain", "x-forwarded-for": "203.0.113.84" }),
    body: cardBody({ cardId: "c01", kind: "card" }),
  });
  assert.equal(wrongType.status, 415);
  disableAlbum();
});

test("card issuance rate limit is 20 per IP", async () => {
  enableAlbum();
  for (let i = 0; i < ALBUM_CARD_IP_MAX; i++) {
    const ok = await handleAlbumCardIssue({
      method: "POST",
      url: "https://bitacorabtc.org/album/v1/card",
      headers: cardHeaders(),
      body: cardBody({ cardId: "c01", kind: "card" }),
      nonce: `${i.toString(16).padStart(2, "0")}${"ab".repeat(15)}`,
    });
    assert.equal(ok.status, 200);
  }
  const limited = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders(),
    body: cardBody({ cardId: "c02", kind: "card" }),
  });
  assert.equal(limited.status, 429);
  disableAlbum();
});

test("card issuance logs nothing about the request", async () => {
  enableAlbum();
  const spies = ["log", "info", "warn", "error", "debug"] as const;
  const calls: string[] = [];
  const original = Object.fromEntries(spies.map((name) => [name, console[name]]));
  for (const name of spies) {
    console[name] = ((...args: unknown[]) => {
      calls.push(args.map(String).join(" "));
    }) as typeof console.log;
  }
  try {
    await handleAlbumCardIssue({
      method: "POST",
      url: "https://bitacorabtc.org/album/v1/card",
      headers: cardHeaders(),
      body: cardBody({ cardId: "c01", kind: "card" }),
    });
  } finally {
    for (const name of spies) console[name] = original[name] as typeof console.log;
  }
  assert.deepEqual(calls, []);
  const joined = calls.join("\n");
  assert.equal(joined.includes("c01"), false);
  assert.equal(joined.includes("203.0.113.80"), false);
  assert.equal(joined.includes("cardId"), false);
  const src = readFileSync(new URL("./album-card-issue.ts", import.meta.url), "utf8");
  const route = readFileSync(
    new URL("../../server/routes/album/v1/card.post.ts", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(src, /console\./);
  assert.doesNotMatch(route, /console\./);
  assert.doesNotMatch(src, /album_leaves|openAlbumSqlite|INSERT/);
  disableAlbum();
});

test("published catalog lists unique card ids", async () => {
  enableAlbum();
  const catalog = await handleAlbumPublicGet("/album/v1/catalog.json");
  assert.equal(catalog.status, 200);
  const body = catalog.body as { entries: { cardId: string; kind: string; issuable: boolean }[] };
  const ids = body.entries.map((row) => row.cardId);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.includes("c01"), true);
  assert.equal(ids.includes("c21"), true);
  assert.equal(body.entries.find((row) => row.cardId === "c16")?.issuable, true);
  assert.equal(body.entries.find((row) => row.cardId === "c17")?.issuable, false);
  assert.equal(body.entries.find((row) => row.cardId === "c21")?.issuable, false);
  disableAlbum();
});

test("global card ceiling returns Retry-After and later recovers", async () => {
  enableAlbum();
  seedAlbumCardGlobalHitsForTests(ALBUM_CARD_GLOBAL_MAX);
  const limited = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "198.51.100.20" }),
    body: cardBody({ cardId: "c01", kind: "card" }),
  });
  assert.equal(limited.status, 429);
  assert.equal(typeof limited.retryAfterSec, "number");
  assert.equal((limited.retryAfterSec ?? 0) > 0, true);
  seedAlbumCardGlobalHitsForTests(ALBUM_CARD_GLOBAL_MAX, Date.now() - 24 * 60 * 60_000 - 1);
  const recovered = await handleAlbumCardIssue({
    method: "POST",
    url: "https://bitacorabtc.org/album/v1/card",
    headers: cardHeaders({ "x-forwarded-for": "198.51.100.21" }),
    body: cardBody({ cardId: "c01", kind: "card" }),
  });
  assert.equal(recovered.status, 200);
  disableAlbum();
});

test("batch close treats only busy and unique conflicts as concurrent", () => {
  assert.equal(albumBatchConflict({ errcode: 5, message: "database is locked" }), true);
  assert.equal(
    albumBatchConflict({ errcode: 1555, message: "UNIQUE constraint failed: album_batches.batch" }),
    true,
  );
  assert.equal(albumBatchConflict({ errcode: 1, message: "no such table: album_batches" }), false);
  const src = readFileSync(new URL("./album-batch.ts", import.meta.url), "utf8");
  assert.match(src, /album batch close failed errcode=/);
  assert.doesNotMatch(src, /console\.error\([^)]*leaf/);
});
