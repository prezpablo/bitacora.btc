/** Ed25519 sign with node:crypto. Never logs or returns the private key. */
import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bytesToHex } from "../domain/album-canonical.ts";
import { keyForBatch, keyForIssuedDay, parseAlbumKeyLog } from "../domain/album-keys.ts";
import { albumKeyId } from "../domain/album-manifest.ts";
import { readAlbumKeyPem } from "./album-enabled.ts";

export function albumKeysPath(env: NodeJS.ProcessEnv = process.env): string {
  return (
    env.BITACORA_ALBUM_KEYS_FILE?.trim() ||
    join(process.cwd(), "public", "album", "v1", "keys.json")
  );
}

export function albumPublicKeyRaw(pem = readAlbumKeyPem()): Uint8Array {
  const priv = createPrivateKey(pem);
  if (priv.asymmetricKeyType !== "ed25519") throw new Error("key");
  const der = createPublicKey(priv).export({ type: "spki", format: "der" });
  return new Uint8Array(der.subarray(der.length - 32));
}

export async function albumSigningKeyId(pem = readAlbumKeyPem()): Promise<string> {
  return albumKeyId(albumPublicKeyRaw(pem));
}

export function loadAlbumKeyLog(env: NodeJS.ProcessEnv = process.env) {
  return parseAlbumKeyLog(JSON.parse(readFileSync(albumKeysPath(env), "utf8")));
}

export async function assertAlbumSignerReady(
  batch: number,
  pem = readAlbumKeyPem(),
): Promise<string> {
  const keyId = await albumSigningKeyId(pem);
  const log = loadAlbumKeyLog();
  const key = keyForBatch(log, keyId, batch);
  if (!key) throw new Error("key");
  const pubHex = Buffer.from(albumPublicKeyRaw(pem)).toString("hex");
  if (key.publicKey !== pubHex) throw new Error("key");
  if (key.status !== "active") throw new Error("key");
  return keyId;
}

export async function assertAlbumCardSignerReady(
  issuedDay: string,
  pem = readAlbumKeyPem(),
): Promise<string> {
  const keyId = await albumSigningKeyId(pem);
  const log = loadAlbumKeyLog();
  const key = keyForIssuedDay(log, keyId, issuedDay);
  if (!key) throw new Error("key");
  const pubHex = Buffer.from(albumPublicKeyRaw(pem)).toString("hex");
  if (key.publicKey !== pubHex) throw new Error("key");
  if (key.status !== "active") throw new Error("key");
  return keyId;
}

export function signAlbumBytes(message: Uint8Array, pem = readAlbumKeyPem()): Uint8Array {
  const key = createPrivateKey(pem);
  if (key.asymmetricKeyType !== "ed25519") throw new Error("key");
  const sig = new Uint8Array(sign(null, message, key));
  const pub = createPublicKey(key);
  if (!verify(null, message, pub, sig)) throw new Error("sig");
  return sig;
}

export function signAlbumHex(message: Uint8Array, pem = readAlbumKeyPem()): string {
  return bytesToHex(signAlbumBytes(message, pem));
}
