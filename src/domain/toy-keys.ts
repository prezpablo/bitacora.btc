/** Fixed toy-key table. Deterministic faces only; no real curve material. */

export const TOY_DIE_SEQUENCE = [3, 6, 1, 5, 2, 4] as const;
export const TOY_KEY_MIN = 1;
export const TOY_KEY_MAX = 6;
export const TOY_ADDRESS_PREFIX = "ejemplo1-";
export const DEFAULT_TOY_PRIVATE = 3;

export type ToyPrivate = 1 | 2 | 3 | 4 | 5 | 6;
export type ToyMessageId = "A" | "B" | "A2" | "B2";

export function isToyPrivate(value: number): value is ToyPrivate {
  return Number.isInteger(value) && value >= TOY_KEY_MIN && value <= TOY_KEY_MAX;
}

/** Public toy key = (private × 4) mod 7, shown as K1–K6. */
export function toyPublicKey(privateKey: ToyPrivate): string {
  return `K${(privateKey * 4) % 7}`;
}

export function toyAddress(privateKey: ToyPrivate): string {
  return `${TOY_ADDRESS_PREFIX}${toyPublicKey(privateKey).toLowerCase()}-simulado`;
}

export function nextDieFace(rollIndex: number): ToyPrivate {
  const face = TOY_DIE_SEQUENCE[((rollIndex % TOY_DIE_SEQUENCE.length) + TOY_DIE_SEQUENCE.length) % TOY_DIE_SEQUENCE.length]!;
  return face;
}

export function toySignature(publicKey: string, messageId: ToyMessageId): string {
  return `F-${publicKey}-${messageId}`;
}

export function toySignatureMatches(signature: string, publicKey: string, messageId: ToyMessageId): boolean {
  return signature === toySignature(publicKey, messageId);
}

export function toyChainText(privateKey: ToyPrivate): {
  privateKey: ToyPrivate;
  publicKey: string;
  address: string;
} {
  return {
    privateKey,
    publicKey: toyPublicKey(privateKey),
    address: toyAddress(privateKey),
  };
}

/** Looks like a real bech32 or base58 address, not an ejemplo/simulado toy value. */
export function looksLikeRealAddress(value: string): boolean {
  const text = value.trim();
  if (!text) return false;
  if (/^(bc1|tb1|bcrt1)/i.test(text) || /\b(bc1|tb1|bcrt1)[0-9a-z]{8,}/i.test(text)) return true;
  if (/\bln(bc|tb|bcrt)[0-9a-z]+/i.test(text)) return true;
  if (/\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b/.test(text)) return true;
  return false;
}

export function isVisiblyFakeToyValue(value: string): boolean {
  const lower = value.toLowerCase();
  const hasMark = lower.includes("ejemplo") || lower.includes("simulado") || /^k[1-6]$/i.test(value) || /^f-k[1-6]-[ab]$/i.test(value);
  const bech32Rejected = /[^qpzry9x8gf2tvdw0s3jn54khce6mua7l1]/i.test(value.replace(/^ejemplo1-/, "x-"));
  return hasMark && (value.includes("-") || /[bio]/i.test(value) || bech32Rejected) && !looksLikeRealAddress(value);
}
