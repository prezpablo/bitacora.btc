/** RFC 6962 SHA-256 Merkle tree, leaf hashes and 10-character short serials. */
import {
  bytesEqual,
  bytesToHex,
  compareBytes,
  concatBytes,
  hexToBytes,
  sha256Bytes,
  taggedBytes,
} from "./album-canonical.ts";

export const ALBUM_LEAF_PREFIX = 0x00;
export const ALBUM_NODE_PREFIX = 0x01;
export const SHORT_SERIAL_TAG = "bitacora/short-serial/v1";
export const SHORT_SERIAL_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export type AlbumInclusionProof = {
  v: 1;
  batch: number;
  leafHash: string;
  index: number;
  count: number;
  path: string[];
};

export async function albumLeafHash(leafBytes: Uint8Array): Promise<Uint8Array> {
  return sha256Bytes(concatBytes(Uint8Array.of(ALBUM_LEAF_PREFIX), leafBytes));
}

export async function albumNodeHash(left: Uint8Array, right: Uint8Array): Promise<Uint8Array> {
  if (left.length !== 32 || right.length !== 32) throw new Error("node");
  return sha256Bytes(concatBytes(Uint8Array.of(ALBUM_NODE_PREFIX), left, right));
}

function base32(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += SHORT_SERIAL_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += SHORT_SERIAL_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

/** First 50 bits of SHA-256("bitacora/short-serial/v1" || 0x00 || leafHash), RFC 4648 base32. */
export async function shortSerialFromLeafHash(leafHash: Uint8Array): Promise<string> {
  if (leafHash.length !== 32) throw new Error("leafHash");
  const digest = await sha256Bytes(taggedBytes(SHORT_SERIAL_TAG, leafHash));
  const top = digest.subarray(0, 7);
  const masked = new Uint8Array(top);
  masked[6] = masked[6]! & 0xc0;
  return base32(masked).slice(0, 10);
}

export function formatShortSerial(shortSerial: string): string {
  if (!/^[A-Z2-7]{10}$/.test(shortSerial)) throw new Error("shortSerial");
  return `${shortSerial.slice(0, 5)}-${shortSerial.slice(5)}`;
}

export function sortLeafHashes(hashes: Uint8Array[]): Uint8Array[] {
  const copy = hashes.map((hash) => {
    if (hash.length !== 32) throw new Error("leafHash");
    return hash;
  });
  copy.sort(compareBytes);
  const unique: Uint8Array[] = [];
  for (const hash of copy) {
    if (unique.length === 0 || !bytesEqual(unique[unique.length - 1]!, hash)) unique.push(hash);
  }
  return unique;
}

function largestPowerOfTwoBelow(n: number): number {
  let k = 1;
  while (k * 2 < n) k *= 2;
  return k;
}

export async function merkleRoot(leafHashes: Uint8Array[]): Promise<Uint8Array> {
  const leaves = sortLeafHashes(leafHashes);
  return merkleTreeHash(leaves);
}

async function merkleTreeHash(leaves: Uint8Array[]): Promise<Uint8Array> {
  const n = leaves.length;
  if (n === 0) throw new Error("empty");
  if (n === 1) return leaves[0]!;
  const k = largestPowerOfTwoBelow(n);
  const left = await merkleTreeHash(leaves.slice(0, k));
  const right = await merkleTreeHash(leaves.slice(k));
  return albumNodeHash(left, right);
}

async function auditPath(index: number, leaves: Uint8Array[]): Promise<Uint8Array[]> {
  const n = leaves.length;
  if (n <= 1) return [];
  const k = largestPowerOfTwoBelow(n);
  if (index < k) {
    const sub = await auditPath(index, leaves.slice(0, k));
    const sibling = await merkleTreeHash(leaves.slice(k));
    return [...sub, sibling];
  }
  const sub = await auditPath(index - k, leaves.slice(k));
  const sibling = await merkleTreeHash(leaves.slice(0, k));
  return [...sub, sibling];
}

export async function buildInclusionProof(
  leafHashes: Uint8Array[],
  leafHash: Uint8Array,
  batch: number,
): Promise<AlbumInclusionProof> {
  if (!Number.isInteger(batch) || batch < 1) throw new Error("batch");
  const leaves = sortLeafHashes(leafHashes);
  const index = leaves.findIndex((item) => bytesEqual(item, leafHash));
  if (index < 0) throw new Error("leafHash");
  const path = await auditPath(index, leaves);
  return {
    v: 1,
    batch,
    leafHash: bytesToHex(leafHash),
    index,
    count: leaves.length,
    path: path.map(bytesToHex),
  };
}

/** Recompute the root from an RFC 6962 audit path. Returns null when the proof is invalid. */
export async function rootFromInclusionProof(
  leafHash: Uint8Array,
  index: number,
  count: number,
  path: Uint8Array[],
): Promise<Uint8Array | null> {
  if (
    !Number.isInteger(index) ||
    !Number.isInteger(count) ||
    index < 0 ||
    count < 1 ||
    index >= count
  )
    return null;
  if (leafHash.length !== 32) return null;
  let fn = index;
  let sn = count - 1;
  let r = leafHash;
  for (const sibling of path) {
    if (sibling.length !== 32 || sn === 0) return null;
    if ((fn & 1) === 1 || fn === sn) {
      r = await albumNodeHash(sibling, r);
      while (fn !== 0 && (fn & 1) === 0) {
        fn >>= 1;
        sn >>= 1;
      }
    } else {
      r = await albumNodeHash(r, sibling);
    }
    fn >>= 1;
    sn >>= 1;
  }
  return sn === 0 ? r : null;
}

export async function verifyInclusionProof(
  proof: AlbumInclusionProof,
  root: Uint8Array,
): Promise<boolean> {
  if (proof.v !== 1) return false;
  try {
    const recomputed = await rootFromInclusionProof(
      hexToBytes(proof.leafHash),
      proof.index,
      proof.count,
      proof.path.map(hexToBytes),
    );
    return recomputed !== null && bytesEqual(recomputed, root);
  } catch {
    return false;
  }
}
