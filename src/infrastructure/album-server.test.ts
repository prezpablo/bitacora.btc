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
    /"schemaHash":"dd7ad0e04435eba0dbcb4b731ace642c5fa88c7ce437c21317bf1f66a23fda70"/,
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
    "dd7ad0e04435eba0dbcb4b731ace642c5fa88c7ce437c21317bf1f66a23fda70",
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
