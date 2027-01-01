import assert from "node:assert/strict";
import { test } from "node:test";
import { utf8Bytes } from "./album-canonical.ts";
import { verifyEd25519, webCryptoEd25519Available } from "./album-ed25519.ts";
import { canonicalManifestBytes, manifestSigInput } from "./album-manifest.ts";

const MANIFEST = {
  v: 1,
  site: "bitacorabtc.org",
  batch: 1,
  prevManifestHash: "00".repeat(32),
  root: "11".repeat(32),
  count: 1,
  closedAt: "2027-01-01T03:00:00Z",
  keyId: "18a5600b8d26c56d",
  schemaHash: "34271d67eaecbf1ee615d5668f9aad442858b8c537d522a7701774de37366977",
};

test("WebCrypto Ed25519 is detected in this runtime", async () => {
  assert.equal(await webCryptoEd25519Available(), true);
  assert.equal(await webCryptoEd25519Available(null), false);
});

test("manifest signature verifies only with the matching key", async () => {
  const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const other = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
  const message = manifestSigInput(canonicalManifestBytes(MANIFEST));
  const signature = new Uint8Array(await crypto.subtle.sign("Ed25519", pair.privateKey, message));
  const publicKey = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const otherPublic = new Uint8Array(await crypto.subtle.exportKey("raw", other.publicKey));
  assert.equal(await verifyEd25519(publicKey, signature, message), true);
  assert.equal(await verifyEd25519(otherPublic, signature, message), false);
  const flipped = new Uint8Array(signature);
  flipped[0] = flipped[0]! ^ 0xff;
  assert.equal(await verifyEd25519(publicKey, flipped, message), false);
  assert.equal(await verifyEd25519(publicKey, signature, utf8Bytes("other")), false);
});

test("feature detection reports false when SubtleCrypto rejects Ed25519", async () => {
  const subtle = {
    importKey: async () => {
      const err = new Error("no");
      err.name = "NotSupportedError";
      throw err;
    },
    verify: async () => false,
  };
  assert.equal(await webCryptoEd25519Available(subtle), false);
});
