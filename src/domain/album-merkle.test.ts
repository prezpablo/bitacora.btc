import assert from "node:assert/strict";
import { test } from "node:test";
import { bytesToHex, hexToBytes } from "./album-canonical.ts";
import {
  albumLeafHash,
  albumNodeHash,
  buildInclusionProof,
  merkleRoot,
  rootFromInclusionProof,
  shortSerialFromLeafHash,
  verifyInclusionProof,
} from "./album-merkle.ts";

async function hashesFor(count: number): Promise<Uint8Array[]> {
  const out: Uint8Array[] = [];
  for (let i = 0; i < count; i++) {
    out.push(await albumLeafHash(new TextEncoder().encode(`leaf-${i}`)));
  }
  return out;
}

test("single-leaf tree root is the leaf hash", async () => {
  const leaves = await hashesFor(1);
  const root = await merkleRoot(leaves);
  assert.equal(bytesToHex(root), bytesToHex(leaves[0]!));
  const proof = await buildInclusionProof(leaves, leaves[0]!, 1);
  assert.deepEqual(proof.path, []);
  assert.equal(await verifyInclusionProof(proof, root), true);
});

test("odd leaf counts follow RFC 6962 split, without duplicating the last node", async () => {
  for (const count of [3, 5, 7]) {
    const leaves = await hashesFor(count);
    const sorted = [...leaves].sort((a, b) => Buffer.compare(a, b));
    const root = await merkleRoot(leaves);
    if (count === 3) {
      const left = await albumNodeHash(sorted[0]!, sorted[1]!);
      const expected = await albumNodeHash(left, sorted[2]!);
      assert.equal(bytesToHex(root), bytesToHex(expected));
    }
    for (let i = 0; i < sorted.length; i++) {
      const proof = await buildInclusionProof(leaves, sorted[i]!, 1);
      assert.equal(proof.index, i);
      assert.equal(proof.count, count);
      assert.equal(await verifyInclusionProof(proof, root), true);
      const recomputed = await rootFromInclusionProof(
        hexToBytes(proof.leafHash),
        proof.index,
        proof.count,
        proof.path.map(hexToBytes),
      );
      assert.equal(bytesToHex(recomputed!), bytesToHex(root));
    }
  }
});

test("short serial is deterministic and 10 base32 characters", async () => {
  const hash = await albumLeafHash(new TextEncoder().encode("same"));
  const a = await shortSerialFromLeafHash(hash);
  const b = await shortSerialFromLeafHash(hash);
  assert.equal(a, b);
  assert.match(a, /^[A-Z2-7]{10}$/);
});

test("duplicate leaf hashes are stored once", async () => {
  const leaves = await hashesFor(2);
  const root = await merkleRoot([...leaves, leaves[0]!]);
  const uniqueRoot = await merkleRoot(leaves);
  assert.equal(bytesToHex(root), bytesToHex(uniqueRoot));
});
