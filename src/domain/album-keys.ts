/** Album key log: public keys, rotation transitions and revocations. */
import {
  ALBUM_SITE,
  HEX16,
  HEX64,
  canonicalBytes,
  isUtcDay,
  taggedBytes,
} from "./album-canonical.ts";

export const KEY_TRANSITION_TAG = "bitacora/album/key-transition/v1";
export const KEY_TRANSITION_ACK_TAG = "bitacora/album/key-transition-ack/v1";
export const KEY_REVOCATION_TAG = "bitacora/album/key-revocation/v1";

export type AlbumKeyRecord = {
  keyId: string;
  publicKey: string;
  validFromBatch: number;
  validToBatch: number | null;
  validFromDay: string;
  validToDay: string | null;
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
  if (record.transitions.length > 0 || record.revocations.length > 0) {
    throw new Error("unimplemented");
  }
  return {
    v: 1,
    keys: record.keys.map(parseKeyRecord),
    transitions: [],
    revocations: [],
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
  if (typeof row.validFromDay !== "string" || !isUtcDay(row.validFromDay)) {
    throw new Error("validFromDay");
  }
  if (
    row.validToDay !== null &&
    (typeof row.validToDay !== "string" || !isUtcDay(row.validToDay))
  ) {
    throw new Error("validToDay");
  }
  if (row.status !== "active" && row.status !== "retired" && row.status !== "revoked")
    throw new Error("status");
  return {
    keyId: row.keyId,
    publicKey: row.publicKey,
    validFromBatch: row.validFromBatch,
    validToBatch: row.validToBatch,
    validFromDay: row.validFromDay,
    validToDay: row.validToDay,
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
  if (key.status === "revoked") return null;
  return key;
}

/** Card signatures are valid only inside the key's inclusive UTC day window. */
export function keyForIssuedDay(
  log: AlbumKeyLog,
  keyId: string,
  issuedDay: string,
): AlbumKeyRecord | null {
  const key = log.keys.find((row) => row.keyId === keyId);
  if (!key) return null;
  if (!isUtcDay(issuedDay)) return null;
  if (issuedDay < key.validFromDay) return null;
  if (key.validToDay !== null && issuedDay > key.validToDay) return null;
  if (key.status === "revoked") return null;
  return key;
}

export const REVOCATION_MARGIN_MS = 24 * 60 * 60 * 1000;

/**
 * A revoked card stays valid only when its batch OTS Bitcoin time predates
 * compromisedAt by the conservative margin. issuedDay alone cannot prove that.
 */
export function cardStatusAfterRevocation(input: {
  compromisedAt: string;
  otsBlockTime: string | null;
  marginMs?: number;
}): "valid" | "suspect" {
  if (!input.otsBlockTime) return "suspect";
  const compromised = Date.parse(input.compromisedAt);
  const block = Date.parse(input.otsBlockTime);
  if (!Number.isFinite(compromised) || !Number.isFinite(block)) return "suspect";
  const margin = input.marginMs ?? REVOCATION_MARGIN_MS;
  return block < compromised - margin ? "valid" : "suspect";
}
