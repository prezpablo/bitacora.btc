import assert from "node:assert/strict";
import { test } from "node:test";
import { canonicalJson, hexToBytes } from "./album-canonical.ts";
import { deriveAlbumVariant } from "./album-variant.ts";

test("canonical JSON sorts keys and rejects null, floats, negatives, non-NFC and lone surrogates", () => {
  assert.equal(canonicalJson({ b: 1, a: "x" }), '{"a":"x","b":1}');
  assert.equal(
    canonicalJson({ tiers: [{ id: "comun", weight: 1 }] }),
    '{"tiers":[{"id":"comun","weight":1}]}',
  );
  assert.throws(() => canonicalJson({ a: null }), /null/);
  assert.throws(() => canonicalJson({ a: 1.5 }), /number/);
  assert.throws(() => canonicalJson({ a: -1 }), /number/);
  assert.throws(() => canonicalJson({ a: "e\u0301" }), /nfc/);
  assert.throws(() => canonicalJson({ a: "\uD800" }), /surrogate/);
});

test("variant derivation is deterministic for the same leaf and block", async () => {
  const leaf = hexToBytes("0e1782b18a4070028c6d2e7e77829d45cb3364ac7fd0fab512592aca0f8b37c8");
  const block = "00000000000000000002a7c4c1e48d76c5a37902165a270156b7a8d72728a054";
  const a = await deriveAlbumVariant(leaf, block);
  const b = await deriveAlbumVariant(leaf, block);
  assert.deepEqual(a, b);
  const other = await deriveAlbumVariant(
    leaf,
    "00000000000000000002a7c4c1e48d76c5a37902165a270156b7a8d72728a055",
  );
  assert.notEqual(a.digest, other.digest);
});
