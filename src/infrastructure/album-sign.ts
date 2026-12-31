/** Ed25519 sign with node:crypto. Never logs or returns the private key. */
import { createPrivateKey, createPublicKey, sign } from "node:crypto";
import { bytesToHex } from "../domain/album-canonical.ts";
import { albumKeyId } from "../domain/album-manifest.ts";
import { readAlbumKeyPem } from "./album-enabled.ts";

export function albumPublicKeyRaw(pem = readAlbumKeyPem()): Uint8Array {
  const key = createPublicKey(createPrivateKey(pem));
  const der = key.export({ type: "spki", format: "der" });
  return new Uint8Array(der.subarray(der.length - 32));
}

export async function albumSigningKeyId(pem = readAlbumKeyPem()): Promise<string> {
  return albumKeyId(albumPublicKeyRaw(pem));
}

export function signAlbumBytes(message: Uint8Array, pem = readAlbumKeyPem()): Uint8Array {
  const key = createPrivateKey(pem);
  return new Uint8Array(sign(null, message, key));
}

export function signAlbumHex(message: Uint8Array, pem = readAlbumKeyPem()): string {
  return bytesToHex(signAlbumBytes(message, pem));
}
