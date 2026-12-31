/** Album key log: public keys, rotation transitions and revocations. */
import { ALBUM_SITE, HEX16, HEX64, canonicalBytes, taggedBytes } from "./album-canonical.ts";

export const KEY_TRANSITION_TAG = "bitacora/album/key-transition/v1";
export const KEY_TRANSITION_ACK_TAG = "bitacora/album/key-transition-ack/v1";
export const KEY_REVOCATION_TAG = "bitacora/album/key-revocation/v1";

export type AlbumKeyRecord = {
  keyId: string;
  publicKey: string;
  validFromBatch: number;
  validToBatch: number | null;
  status: "active" | "retired" | "revoked";
};

export type AlbumKeyTransition = {
  v: 1;
  site: typeof ALBUM_SITE;
  oldKeyId: string;
  newKeyId: string;
  newPublicKey: string;
  validFromBatch: number;
};

export type AlbumKeyRevocation = {
  v: 1;
  site: typeof ALBUM_SITE;
  keyId: string;
  compromisedAt: string;
  suspectFromBatch: number;
};

export type AlbumKeyLog = {
  v: 1;
  keys: AlbumKeyRecord[];
  transitions: { transition: AlbumKeyTransition; oldSignature: string; newSignature: string }[];
  revocations: { revocation: AlbumKeyRevocation; signature: string; keyId: string }[];
};

const SIG128 = /^[0-9a-f]{128}$/;
const CLOSED = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

export function parseAlbumKeyLog(value: unknown): AlbumKeyLog {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("keys");
  const record = value as Record<string, unknown>;
  if (record.v !== 1) throw new Error("v");
  if (
    !Array.isArray(record.keys) ||
    !Array.isArray(record.transitions) ||
    !Array.isArray(record.revocations)
  ) {
    throw new Error("keys");
  }
  return {
    v: 1,
    keys: record.keys.map(parseKeyRecord),
    transitions: record.transitions.map(parseTransitionRow),
    revocations: record.revocations.map(parseRevocationRow),
  };
}

function parseKeyRecord(value: unknown): AlbumKeyRecord {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("key");
  const row = value as Record<string, unknown>;
  if (typeof row.keyId !== "string" || !HEX16.test(row.keyId)) throw new Error("keyId");
  if (typeof row.publicKey !== "string" || !HEX64.test(row.publicKey)) throw new Error("publicKey");
  if (
    typeof row.validFromBatch !== "number" ||
    !Number.isInteger(row.validFromBatch) ||
    row.validFromBatch < 1
  ) {
    throw new Error("validFromBatch");
  }
  if (
    row.validToBatch !== null &&
    (typeof row.validToBatch !== "number" || !Number.isInteger(row.validToBatch))
  ) {
    throw new Error("validToBatch");
  }
  if (row.status !== "active" && row.status !== "retired" && row.status !== "revoked")
    throw new Error("status");
  return {
    keyId: row.keyId,
    publicKey: row.publicKey,
    validFromBatch: row.validFromBatch,
    validToBatch: row.validToBatch,
    status: row.status,
  };
}

export function parseAlbumKeyTransition(value: unknown): AlbumKeyTransition {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("transition");
  const row = value as Record<string, unknown>;
  if (row.v !== 1) throw new Error("v");
  if (row.site !== ALBUM_SITE) throw new Error("site");
  if (typeof row.oldKeyId !== "string" || !HEX16.test(row.oldKeyId)) throw new Error("oldKeyId");
  if (typeof row.newKeyId !== "string" || !HEX16.test(row.newKeyId)) throw new Error("newKeyId");
  if (typeof row.newPublicKey !== "string" || !HEX64.test(row.newPublicKey))
    throw new Error("newPublicKey");
  if (
    typeof row.validFromBatch !== "number" ||
    !Number.isInteger(row.validFromBatch) ||
    row.validFromBatch < 1
  ) {
    throw new Error("validFromBatch");
  }
  return {
    v: 1,
    site: ALBUM_SITE,
    oldKeyId: row.oldKeyId,
    newKeyId: row.newKeyId,
    newPublicKey: row.newPublicKey,
    validFromBatch: row.validFromBatch,
  };
}

export function parseAlbumKeyRevocation(value: unknown): AlbumKeyRevocation {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("revocation");
  const row = value as Record<string, unknown>;
  if (row.v !== 1) throw new Error("v");
  if (row.site !== ALBUM_SITE) throw new Error("site");
  if (typeof row.keyId !== "string" || !HEX16.test(row.keyId)) throw new Error("keyId");
  if (typeof row.compromisedAt !== "string" || !CLOSED.test(row.compromisedAt))
    throw new Error("compromisedAt");
  if (
    typeof row.suspectFromBatch !== "number" ||
    !Number.isInteger(row.suspectFromBatch) ||
    row.suspectFromBatch < 1
  ) {
    throw new Error("suspectFromBatch");
  }
  return {
    v: 1,
    site: ALBUM_SITE,
    keyId: row.keyId,
    compromisedAt: row.compromisedAt,
    suspectFromBatch: row.suspectFromBatch,
  };
}

function parseTransitionRow(value: unknown) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("transition");
  const row = value as Record<string, unknown>;
  if (typeof row.oldSignature !== "string" || !SIG128.test(row.oldSignature))
    throw new Error("oldSignature");
  if (typeof row.newSignature !== "string" || !SIG128.test(row.newSignature))
    throw new Error("newSignature");
  return {
    transition: parseAlbumKeyTransition(row.transition),
    oldSignature: row.oldSignature,
    newSignature: row.newSignature,
  };
}

function parseRevocationRow(value: unknown) {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("revocation");
  const row = value as Record<string, unknown>;
  if (typeof row.signature !== "string" || !SIG128.test(row.signature))
    throw new Error("signature");
  if (typeof row.keyId !== "string" || !HEX16.test(row.keyId)) throw new Error("keyId");
  return {
    revocation: parseAlbumKeyRevocation(row.revocation),
    signature: row.signature,
    keyId: row.keyId,
  };
}

export function transitionSigInput(transition: AlbumKeyTransition, ack = false): Uint8Array {
  return taggedBytes(
    ack ? KEY_TRANSITION_ACK_TAG : KEY_TRANSITION_TAG,
    canonicalBytes(parseAlbumKeyTransition(transition)),
  );
}

export function revocationSigInput(revocation: AlbumKeyRevocation): Uint8Array {
  return taggedBytes(KEY_REVOCATION_TAG, canonicalBytes(parseAlbumKeyRevocation(revocation)));
}

export function keyForBatch(log: AlbumKeyLog, keyId: string, batch: number): AlbumKeyRecord | null {
  const key = log.keys.find((row) => row.keyId === keyId);
  if (!key) return null;
  if (batch < key.validFromBatch) return null;
  if (key.validToBatch !== null && batch > key.validToBatch) return null;
  if (key.status === "revoked") {
    const revoked = log.revocations.some(
      (row) => row.revocation.keyId === keyId && batch >= row.revocation.suspectFromBatch,
    );
    if (revoked) return null;
  }
  return key;
}
