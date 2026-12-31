/** Daily album manifest canonical bytes, signing input and chain hash. */
import {
  ALBUM_SITE,
  HEX16,
  HEX64,
  bytesToHex,
  canonicalBytes,
  concatBytes,
  hexToBytes,
  isClosedAt,
  sha256Bytes,
  taggedBytes,
  utf8Bytes,
} from "./album-canonical.ts";
import { ALBUM_LEAF_SCHEMA_ID } from "./album-card.ts";

export const MANIFEST_SIG_TAG = "bitacora/album/manifest-sig/v1";
export const MANIFEST_HASH_TAG = "bitacora/album/manifest-hash/v1";
export const GENESIS_PREV_MANIFEST_HASH = "00".repeat(32);
export const ALBUM_SCHEMA_HASH = "34271d67eaecbf1ee615d5668f9aad442858b8c537d522a7701774de37366977";
export const ALBUM_SCHEMA_HASH_V1 =
  "dd7ad0e04435eba0dbcb4b731ace642c5fa88c7ce437c21317bf1f66a23fda70";

export type AlbumManifest = {
  v: 1;
  site: typeof ALBUM_SITE;
  batch: number;
  prevManifestHash: string;
  root: string;
  count: number;
  closedAt: string;
  keyId: string;
  schemaHash: string;
};

export async function albumSchemaHash(schemaId: string = ALBUM_LEAF_SCHEMA_ID): Promise<string> {
  return bytesToHex(await sha256Bytes(utf8Bytes(schemaId)));
}

export async function albumCardSchemaHash(): Promise<string> {
  const hash = await albumSchemaHash(ALBUM_LEAF_SCHEMA_ID);
  if (hash !== ALBUM_SCHEMA_HASH) throw new Error("schemaHash");
  return hash;
}

export function parseAlbumManifest(value: unknown): AlbumManifest {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("manifest");
  const record = value as Record<string, unknown>;
  const allowed = [
    "v",
    "site",
    "batch",
    "prevManifestHash",
    "root",
    "count",
    "closedAt",
    "keyId",
    "schemaHash",
  ];
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) throw new Error("unknown");
  }
  if (record.v !== 1) throw new Error("v");
  if (record.site !== ALBUM_SITE) throw new Error("site");
  if (typeof record.batch !== "number" || !Number.isInteger(record.batch) || record.batch < 1)
    throw new Error("batch");
  if (typeof record.prevManifestHash !== "string" || !HEX64.test(record.prevManifestHash)) {
    throw new Error("prevManifestHash");
  }
  if (typeof record.root !== "string" || !HEX64.test(record.root)) throw new Error("root");
  if (typeof record.count !== "number" || !Number.isInteger(record.count) || record.count < 1)
    throw new Error("count");
  if (typeof record.closedAt !== "string" || !isClosedAt(record.closedAt))
    throw new Error("closedAt");
  if (typeof record.keyId !== "string" || !HEX16.test(record.keyId)) throw new Error("keyId");
  if (record.schemaHash === ALBUM_SCHEMA_HASH_V1) throw new Error("legacy");
  if (typeof record.schemaHash !== "string" || record.schemaHash !== ALBUM_SCHEMA_HASH)
    throw new Error("schemaHash");
  if (record.batch === 1 && record.prevManifestHash !== GENESIS_PREV_MANIFEST_HASH)
    throw new Error("prevManifestHash");
  if (record.batch >= 2 && record.prevManifestHash === GENESIS_PREV_MANIFEST_HASH)
    throw new Error("prevManifestHash");
  return {
    v: 1,
    site: ALBUM_SITE,
    batch: record.batch,
    prevManifestHash: record.prevManifestHash,
    root: record.root,
    count: record.count,
    closedAt: record.closedAt,
    keyId: record.keyId,
    schemaHash: record.schemaHash,
  };
}

export function canonicalManifestBytes(manifest: unknown): Uint8Array {
  return canonicalBytes(parseAlbumManifest(manifest));
}

export function manifestSigInput(manifestBytes: Uint8Array): Uint8Array {
  return taggedBytes(MANIFEST_SIG_TAG, manifestBytes);
}

export async function albumManifestHash(
  manifestBytes: Uint8Array,
  signature: Uint8Array,
): Promise<Uint8Array> {
  if (signature.length !== 64) throw new Error("signature");
  return sha256Bytes(
    concatBytes(utf8Bytes(MANIFEST_HASH_TAG), Uint8Array.of(0x00), manifestBytes, signature),
  );
}

export async function albumKeyId(publicKey: Uint8Array): Promise<string> {
  if (publicKey.length !== 32) throw new Error("publicKey");
  return bytesToHex((await sha256Bytes(publicKey)).subarray(0, 8));
}

export function parseSignatureHex(signatureHex: string): Uint8Array {
  const bytes = hexToBytes(signatureHex);
  if (bytes.length !== 64) throw new Error("signature");
  return bytes;
}
