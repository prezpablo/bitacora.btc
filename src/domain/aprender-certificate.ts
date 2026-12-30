import { bytesToHex } from "./album21.ts";
import { localDay, type AprenderProgress } from "./aprender-progress.ts";

export const CERT_KIND = "bitacora-aprender-cert";
export const CERT_SITE = "bitacorabtc.org";
export const CERT_UNITS = ["u0", "u1", "u2", "u3"] as const;
export const CERT_JSON_NAME = "bitacora-certificado.json";
export const CERT_OTS_NAME = "bitacora-certificado.json.ots";
export const CERT_SALT_HEX = /^[0-9a-f]{64}$/;
export const OTS_NONCE_BYTES = 16;

export type AprenderCertificate = {
  v: 1;
  kind: typeof CERT_KIND;
  site: typeof CERT_SITE;
  units: typeof CERT_UNITS;
  date: string;
  salt: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function randomCertSalt(random: (bytes: Uint8Array) => Uint8Array = defaultRandom): string {
  const buf = new Uint8Array(32);
  random(buf);
  return bytesToHex(buf);
}

export function randomOtsNonce(random: (bytes: Uint8Array) => Uint8Array = defaultRandom): Uint8Array {
  const buf = new Uint8Array(OTS_NONCE_BYTES);
  random(buf);
  return buf;
}

function defaultRandom(bytes: Uint8Array): Uint8Array {
  crypto.getRandomValues(bytes);
  return bytes;
}

/** Canonical UTF-8 JSON: sorted keys, no whitespace. No nickname and no answers. */
export function canonicalCertificateBytes(input: { date: string; salt: string }): Uint8Array {
  if (!DAY.test(input.date)) throw new Error("date");
  if (!CERT_SALT_HEX.test(input.salt)) throw new Error("salt");
  const payload = {
    date: input.date,
    kind: CERT_KIND,
    salt: input.salt,
    site: CERT_SITE,
    units: [...CERT_UNITS],
    v: 1,
  };
  return new TextEncoder().encode(JSON.stringify(payload));
}

export function certificateFields(bytes: Uint8Array): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
}

function ownedBytes(data: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  return copy;
}

export async function sha256Bytes(data: Uint8Array): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", ownedBytes(data));
  return new Uint8Array(digest);
}

/** File hash, then append 16-byte nonce and SHA-256 again, as the standard OTS client does. */
export async function commitmentFromCertificate(
  certBytes: Uint8Array,
  nonce: Uint8Array,
): Promise<{ fileHash: Uint8Array; commitment: Uint8Array }> {
  if (nonce.length !== OTS_NONCE_BYTES) throw new Error("nonce");
  const fileHash = await sha256Bytes(certBytes);
  const joined = new Uint8Array(fileHash.length + nonce.length);
  joined.set(fileHash, 0);
  joined.set(nonce, fileHash.length);
  const commitment = await sha256Bytes(joined);
  return { fileHash, commitment };
}

export function certDate(now = new Date()): string {
  return localDay(now);
}

export function hasCertSalt(progress: AprenderProgress): boolean {
  return Boolean(progress.certSalt && CERT_SALT_HEX.test(progress.certSalt));
}

/** Create the salt only when the caller is generating the certificate or confirming the stamp. */
export function ensureCertSalt(
  progress: AprenderProgress,
  random: (bytes: Uint8Array) => Uint8Array = defaultRandom,
): AprenderProgress {
  if (hasCertSalt(progress)) return progress;
  return { ...progress, certSalt: randomCertSalt(random) };
}
