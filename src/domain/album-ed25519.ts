/** Browser Ed25519 verify via WebCrypto. Later PRs can fall back when this returns false. */
import { ownedBytes } from "./album-canonical.ts";

export type Ed25519Subtle = Pick<SubtleCrypto, "importKey" | "verify">;

function errorName(err: unknown): string {
  if (err && typeof err === "object" && "name" in err) return String(err.name);
  return "";
}

export async function webCryptoEd25519Available(
  subtle: Ed25519Subtle | null | undefined = globalThis.crypto?.subtle,
): Promise<boolean> {
  if (!subtle) return false;
  try {
    await subtle.importKey("raw", ownedBytes(new Uint8Array(32)), "Ed25519", false, ["verify"]);
    return true;
  } catch (err) {
    const name = errorName(err);
    if (name === "NotSupportedError" || name === "NotSupported") return false;
    return name === "DataError" || name === "OperationError";
  }
}

export async function verifyEd25519(
  publicKey: Uint8Array,
  signature: Uint8Array,
  message: Uint8Array,
  subtle: Ed25519Subtle | null | undefined = globalThis.crypto?.subtle,
): Promise<boolean> {
  if (!subtle) return false;
  if (publicKey.length !== 32 || signature.length !== 64) return false;
  try {
    const key = await subtle.importKey("raw", ownedBytes(publicKey), "Ed25519", false, ["verify"]);
    return await subtle.verify("Ed25519", key, ownedBytes(signature), ownedBytes(message));
  } catch {
    return false;
  }
}
