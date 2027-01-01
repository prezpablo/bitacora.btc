import { lstatSync, readFileSync } from "node:fs";
import { createPrivateKey } from "node:crypto";

export const ALBUM_ENABLED_ENV = "BITACORA_ALBUM_ENABLED";
export const ALBUM_KEY_FILE_ENV = "BITACORA_ALBUM_KEY_FILE";

export function albumFlagOn(env: NodeJS.ProcessEnv = process.env): boolean {
  return env[ALBUM_ENABLED_ENV]?.trim() === "1";
}

export function albumKeyPath(env: NodeJS.ProcessEnv = process.env): string {
  return env[ALBUM_KEY_FILE_ENV]?.trim() || "";
}

function modeOk(mode: number): boolean {
  if ((mode & 0o077) !== 0) return false;
  const bits = mode & 0o777;
  return bits === 0o400 || bits === 0o600;
}

function ownerOk(uid: number): boolean {
  const self = typeof process.getuid === "function" ? process.getuid() : uid;
  return uid === 0 || uid === self;
}

/** Regular non-symlink file, owner root or this process, mode 0400 or 0600, Ed25519. */
export function albumKeyReadable(env: NodeJS.ProcessEnv = process.env): boolean {
  const path = albumKeyPath(env);
  if (!path) return false;
  try {
    const st = lstatSync(path);
    if (!st.isFile() || st.isSymbolicLink()) return false;
    if (!ownerOk(st.uid) || !modeOk(st.mode)) return false;
    const pem = readFileSync(path, "utf8");
    const key = createPrivateKey(pem);
    return key.asymmetricKeyType === "ed25519";
  } catch {
    return false;
  }
}

/** Routes and the timer stay off unless the flag is 1 and the key file is ready. */
export function albumFeatureReady(env: NodeJS.ProcessEnv = process.env): boolean {
  return albumFlagOn(env) && albumKeyReadable(env);
}

export function albumDisabledStatus(env: NodeJS.ProcessEnv = process.env): 404 | 503 {
  return albumFlagOn(env) ? 503 : 404;
}

export function readAlbumKeyPem(env: NodeJS.ProcessEnv = process.env): string {
  if (!albumKeyReadable(env)) throw new Error("key");
  return readFileSync(albumKeyPath(env), "utf8");
}
