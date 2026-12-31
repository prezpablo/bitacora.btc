import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  bytesToHex,
  canonicalJson,
  hexToBytes,
  sha256Bytes,
  utf8Bytes,
} from "./album-canonical.ts";
import { canonicalAlbumCardBytes, canonicalAlbumCardJson } from "./album-card.ts";
import { verifyEd25519, webCryptoEd25519Available } from "./album-ed25519.ts";
import {
  albumCardSchemaHash,
  albumKeyId,
  albumManifestHash,
  albumSchemaHash,
  canonicalManifestBytes,
  manifestSigInput,
  parseAlbumManifest,
} from "./album-manifest.ts";
import {
  albumLeafHash,
  buildInclusionProof,
  formatShortSerial,
  merkleRoot,
  shortSerialFromLeafHash,
  sortLeafHashes,
  verifyInclusionProof,
} from "./album-merkle.ts";
import { deriveAlbumVariant, parseRarityTable } from "./album-variant.ts";

type Golden = {
  label: string;
  publicKeyHex: string;
  keyId: string;
  leaves: { leaf: unknown; canonical: string; leafHash: string; shortSerial: string }[];
  sortedLeafHashes: string[];
  root: string;
  inclusionProof: {
    v: 1;
    batch: number;
    leafHash: string;
    index: number;
    count: number;
    path: string[];
  };
  manifest: unknown;
  manifestCanonical: string;
  manifestSignatureHex: string;
  manifestHash: string;
  fakeAnchorBlockHashDisplay: string;
  fakeAnchorBlockHashInternalHex: string;
  rarityTable: unknown;
  rarityTableCanonical: string;
  variants: { leafHash: string; digest: string; x: number; tier: string; bounds: number[] }[];
};

const golden = JSON.parse(
  readFileSync(new URL("./fixtures/album-crypto-vectors.json", import.meta.url), "utf8"),
) as Golden;

test("golden fixture is labeled TEST ONLY", () => {
  assert.match(golden.label, /TEST ONLY/);
  assert.equal(golden.publicKeyHex.length, 64);
  assert.equal(golden.root, "de4e6ba2499c75026a610266149d0948d3b2ab4ed3dd5fabc856a0e2507f81a5");
});

test("v1.1 leaves match golden canonical bytes, hashes and short serials", async () => {
  for (const row of golden.leaves) {
    assert.equal(canonicalAlbumCardJson(row.leaf), row.canonical);
    const bytes = canonicalAlbumCardBytes(row.leaf);
    const hash = await albumLeafHash(bytes);
    assert.equal(bytesToHex(hash), row.leafHash);
    const shortSerial = await shortSerialFromLeafHash(hash);
    assert.equal(shortSerial, row.shortSerial);
    assert.equal(
      formatShortSerial(shortSerial),
      `${row.shortSerial.slice(0, 5)}-${row.shortSerial.slice(5)}`,
    );
  }
});

test("golden Merkle root, sort order and inclusion proof match", async () => {
  const hashes = golden.leaves.map((row) => hexToBytes(row.leafHash));
  const sorted = sortLeafHashes(hashes);
  assert.deepEqual(sorted.map(bytesToHex), golden.sortedLeafHashes);
  const root = await merkleRoot(hashes);
  assert.equal(bytesToHex(root), golden.root);
  const proof = await buildInclusionProof(hashes, hexToBytes(golden.inclusionProof.leafHash), 1);
  assert.deepEqual(proof, golden.inclusionProof);
  assert.equal(await verifyInclusionProof(proof, root), true);
  const tampered = { ...proof, path: [...proof.path].reverse() };
  assert.equal(await verifyInclusionProof(tampered, root), false);
});

test("golden manifest canonical bytes, schema hash, signature and manifest hash match", async () => {
  assert.equal(
    new TextDecoder().decode(canonicalManifestBytes(golden.manifest)),
    golden.manifestCanonical,
  );
  assert.equal(await albumSchemaHash(), (golden.manifest as { schemaHash: string }).schemaHash);
  assert.equal(
    await albumCardSchemaHash(),
    "dd7ad0e04435eba0dbcb4b731ace642c5fa88c7ce437c21317bf1f66a23fda70",
  );
  assert.equal(await albumKeyId(hexToBytes(golden.publicKeyHex)), golden.keyId);
  const manifestBytes = canonicalManifestBytes(golden.manifest);
  const sigInput = manifestSigInput(manifestBytes);
  const signature = hexToBytes(golden.manifestSignatureHex);
  assert.equal(await webCryptoEd25519Available(), true);
  assert.equal(await verifyEd25519(hexToBytes(golden.publicKeyHex), signature, sigInput), true);
  const other = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const otherRaw = new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey));
  assert.equal(await verifyEd25519(otherRaw, signature, sigInput), false);
  const manifestHash = await albumManifestHash(manifestBytes, signature);
  assert.equal(bytesToHex(manifestHash), golden.manifestHash);
});

test("golden variants match leaf hash plus reversed anchor block hash", async () => {
  const table = parseRarityTable(golden.rarityTable);
  assert.equal(canonicalJson(table), golden.rarityTableCanonical);
  const internal = hexToBytes(golden.fakeAnchorBlockHashDisplay).reverse();
  assert.equal(bytesToHex(internal), golden.fakeAnchorBlockHashInternalHex);
  for (const row of golden.variants) {
    const variant = await deriveAlbumVariant(
      hexToBytes(row.leafHash),
      golden.fakeAnchorBlockHashDisplay,
      table,
    );
    assert.equal(variant.digest, row.digest);
    assert.equal(variant.x, row.x);
    assert.equal(variant.tier, row.tier);
    assert.deepEqual(variant.bounds, row.bounds);
  }
});

test("schema hash helper is SHA-256 of the SPEC schema id", async () => {
  const digest = await sha256Bytes(utf8Bytes("bitacora-album-leaf-schema-v1"));
  assert.equal(bytesToHex(digest), await albumSchemaHash());
});

test("closedAt rejects impossible dates and later batches reject an all-zero prev hash", () => {
  const base = golden.manifest as Record<string, unknown>;
  assert.throws(
    () => parseAlbumManifest({ ...base, closedAt: "2027-02-30T03:00:00Z" }),
    /closedAt/,
  );
  assert.throws(
    () => parseAlbumManifest({ ...base, batch: 2, prevManifestHash: "00".repeat(32) }),
    /prevManifestHash/,
  );
});
