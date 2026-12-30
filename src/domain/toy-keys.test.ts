import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  DEFAULT_TOY_PRIVATE,
  looksLikeRealAddress,
  nextDieFace,
  TOY_DIE_SEQUENCE,
  toyAddress,
  toyPublicKey,
  toySignature,
  toySignatureMatches,
} from "./toy-keys.ts";

test("toy die follows the fixed sequence 3,6,1,5,2,4 and wraps", () => {
  assert.deepEqual([...TOY_DIE_SEQUENCE], [3, 6, 1, 5, 2, 4]);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6].map((i) => nextDieFace(i)),
    [3, 6, 1, 5, 2, 4, 3],
  );
});

test("toy public key and ejemplo1 address stay one-way and visibly fake", () => {
  assert.equal(toyPublicKey(1), "K4");
  assert.equal(toyPublicKey(2), "K1");
  assert.equal(toyPublicKey(3), "K5");
  assert.equal(toyPublicKey(4), "K2");
  assert.equal(toyPublicKey(5), "K6");
  assert.equal(toyPublicKey(6), "K3");
  assert.equal(toyAddress(3), "ejemplo1-k5-simulado");
  assert.equal(toyAddress(DEFAULT_TOY_PRIVATE), "ejemplo1-k5-simulado");
  for (const n of [1, 2, 3, 4, 5, 6] as const) {
    const address = toyAddress(n);
    assert.match(address, /^ejemplo1-k[1-6]-simulado$/);
    assert.equal(looksLikeRealAddress(address), false);
    assert.match(address, /[-bio]/);
  }
});

test("toy signature depends on the public key and the message letter", () => {
  assert.equal(toySignature("K5", "A"), "F-K5-A");
  assert.equal(toySignatureMatches("F-K5-A", "K5", "A"), true);
  assert.equal(toySignatureMatches("F-K5-A", "K5", "B"), false);
});

test("toy-keys.ts never calls Math.random or crypto", () => {
  const src = readFileSync(new URL("./toy-keys.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /Math\.random\s*\(/);
  assert.doesNotMatch(src, /crypto\.(subtle|getRandomValues)/);
  assert.doesNotMatch(src, /from ["']node:crypto["']/);
  assert.doesNotMatch(src, /secp256k1|bip39|mnemonic/i);
});

test("real-looking bech32 and base58 strings are detected", () => {
  assert.equal(looksLikeRealAddress("bc1qejemplo000montevideo000simulado"), true);
  assert.equal(looksLikeRealAddress("ejemplo1-montevideo-simulado"), false);
  assert.equal(looksLikeRealAddress("1BoatSLRHtKNngkdXEeobR76b53LETtpyT"), true);
});
