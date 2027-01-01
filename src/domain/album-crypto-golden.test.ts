import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  bytesToHex,
  canonicalJson,
  hexToBytes,
  sha256Bytes,
  taggedBytes,
  utf8Bytes,
} from "./album-canonical.ts";
import {
  canonicalAlbumLeafBytes,
  canonicalAlbumLeafJson,
  canonicalIssuedCardBytes,
  canonicalIssuedCardJson,
  cardSigInput,
  parseAlbumIssueRequest,
  parseAlbumLeaf,
  parseIssuedCard,
} from "./album-card.ts";
import { catalogEntryForIssue } from "./album-catalog.ts";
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

type GoldenCard = {
  request: { cardId: string; kind: string };
  card: unknown;
  cardCanonical: string;
  cardSigInputHex: string;
  cardSig: string;
  serial: string;
  leaf: unknown;
  canonical: string;
  leafHash: string;
  shortSerial: string;
};

type Golden = {
  label: string;
  specVersion: string;
  publicKeyHex: string;
  keyId: string;
  catalogTestOnly: { cardId: string; kind: string }[];
  issuedCards: GoldenCard[];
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
  publishedManifestFile: string;
  publishedManifestFileSha256: string;
  fakeAnchorBlockHashDisplay: string;
  fakeAnchorBlockHashInternalHex: string;
  rarityTable: unknown;
  rarityTableCanonical: string;
  variants: { leafHash: string; digest: string; x: number; tier: string; bounds: number[] }[];
  negativeChecks: Record<string, boolean>;
};

const golden = JSON.parse(
  readFileSync(new URL("./fixtures/album-crypto-vectors.json", import.meta.url), "utf8"),
) as Golden;

test("golden fixture is labeled TEST ONLY", () => {
  assert.match(golden.label, /TEST ONLY/);
  assert.equal(golden.specVersion, "1.3");
  assert.equal(golden.publicKeyHex.length, 64);
  assert.equal(golden.root, "d85f58dead0af3cac2bd36a9b8d4b7b4ff9e79e2a17362e21393dfcd4e7e1ca0");
  assert.equal(
    golden.manifestHash,
    "b2f7906dc92151459e85e0e08cac6e2ff48127af1be36fc0b35c5e48c47d5cc0",
  );
});

test("v1.3 issued cards and leaves match golden canonical bytes, hashes and signatures", async () => {
  assert.equal(await webCryptoEd25519Available(), true);
  const publicKey = hexToBytes(golden.publicKeyHex);
  for (const row of golden.issuedCards) {
    assert.equal(canonicalIssuedCardJson(row.card), row.cardCanonical);
    const cardBytes = canonicalIssuedCardBytes(row.card);
    const sigInput = cardSigInput(cardBytes);
    assert.equal(bytesToHex(sigInput), row.cardSigInputHex);
    assert.equal(await verifyEd25519(publicKey, hexToBytes(row.cardSig), sigInput), true);
    const underManifest = taggedBytes("bitacora/album/manifest-sig/v1", cardBytes);
    assert.equal(await verifyEd25519(publicKey, hexToBytes(row.cardSig), underManifest), false);

    assert.equal(canonicalAlbumLeafJson(row.leaf), row.canonical);
    const leafBytes = canonicalAlbumLeafBytes(row.leaf);
    const hash = await albumLeafHash(leafBytes);
    assert.equal(bytesToHex(hash), row.leafHash);
    const shortSerial = await shortSerialFromLeafHash(hash);
    assert.equal(shortSerial, row.shortSerial);
    assert.equal(
      formatShortSerial(shortSerial),
      `${row.shortSerial.slice(0, 5)}-${row.shortSerial.slice(5)}`,
    );
    const parsed = parseAlbumLeaf(row.leaf);
    assert.equal(parsed.card.cardId, row.request.cardId);
    assert.equal("lang" in (row.card as object), false);
    assert.equal("phrase" in (row.card as object), false);
  }
});

test("golden Merkle root, sort order and inclusion proof match", async () => {
  const hashes = golden.issuedCards.map((row) => hexToBytes(row.leafHash));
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
    "34271d67eaecbf1ee615d5668f9aad442858b8c537d522a7701774de37366977",
  );
  assert.equal(await albumKeyId(hexToBytes(golden.publicKeyHex)), golden.keyId);
  const manifestBytes = canonicalManifestBytes(golden.manifest);
  const sigInput = manifestSigInput(manifestBytes);
  const signature = hexToBytes(golden.manifestSignatureHex);
  assert.equal(await webCryptoEd25519Available(), true);
  assert.equal(await verifyEd25519(hexToBytes(golden.publicKeyHex), signature, sigInput), true);
  const underCard = taggedBytes("bitacora/album/card-sig/v1", manifestBytes);
  assert.equal(await verifyEd25519(hexToBytes(golden.publicKeyHex), signature, underCard), false);
  const other = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const otherRaw = new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey));
  assert.equal(await verifyEd25519(otherRaw, signature, sigInput), false);
  const manifestHash = await albumManifestHash(manifestBytes, signature);
  assert.equal(bytesToHex(manifestHash), golden.manifestHash);
  const fileHash = await sha256Bytes(utf8Bytes(golden.publishedManifestFile));
  assert.equal(bytesToHex(fileHash), golden.publishedManifestFileSha256);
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

test("schema hash helper is SHA-256 of the SPEC v2 schema id", async () => {
  const digest = await sha256Bytes(utf8Bytes("bitacora-album-leaf-schema-v2"));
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
  assert.throws(
    () =>
      parseAlbumManifest({
        ...base,
        schemaHash: "dd7ad0e04435eba0dbcb4b731ace642c5fa88c7ce437c21317bf1f66a23fda70",
      }),
    /legacy/,
  );
});

test("v1.3 negative checks reject tag replay, tampering and bad issue requests", async () => {
  assert.equal(golden.negativeChecks.cardSigUnderManifestTagRejected, true);
  assert.equal(golden.negativeChecks.manifestSigUnderCardTagRejected, true);
  const row = golden.issuedCards[0]!;
  const tampered = { ...(row.card as Record<string, unknown>), issuedDay: "2027-01-02" };
  const tamperedInput = cardSigInput(canonicalIssuedCardBytes(tampered));
  assert.equal(
    await verifyEd25519(hexToBytes(golden.publicKeyHex), hexToBytes(row.cardSig), tamperedInput),
    false,
  );
  assert.throws(() => parseAlbumIssueRequest({ cardId: "c01", kind: "card", lang: "es" }), /body/);
  assert.throws(() => parseAlbumIssueRequest({ cardId: "c01", kind: "monument" }), /cardId/);
  const testCatalog = golden.catalogTestOnly.map((entry) => ({
    cardId: entry.cardId,
    kind: entry.kind as "card" | "commemorative" | "country" | "monument",
    edition: 1,
    image: "",
    illustrationSha256: "11".repeat(32),
    license: "CC BY-NC-SA 4.0" as const,
    credit: "bitacorabtc.org" as const,
  }));
  assert.equal(catalogEntryForIssue("c01", "country", testCatalog), null);
  assert.equal(catalogEntryForIssue("c01", "card", testCatalog)?.cardId, "c01");
  assert.throws(() => parseAlbumLeaf({ ...(row.leaf as object), v: 1 }), /legacy/);
  assert.throws(() => parseIssuedCard({ ...(row.card as object), phrase: "hola" }), /forbidden/);
});
