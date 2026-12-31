import { accessSync, constants, readFileSync } from "node:fs";

export const ALBUM_ENABLED_ENV = "BITACORA_ALBUM_ENABLED";
export const ALBUM_KEY_FILE_ENV = "BITACORA_ALBUM_KEY_FILE";

export function albumFlagOn(env: NodeJS.ProcessEnv = process.env): boolean {
  return env[ALBUM_ENABLED_ENV]?.trim() === "1";
}

export function albumKeyPath(env: NodeJS.ProcessEnv = process.env): string {
  return env[ALBUM_KEY_FILE_ENV]?.trim() || "";
}

export function albumKeyReadable(env: NodeJS.ProcessEnv = process.env): boolean {
  const path = albumKeyPath(env);
  if (!path) return false;
  try {
    accessSync(path, constants.R_OK);
    return true;
  } catch {
    return false;
  }
}

/** Routes and the timer stay off unless the flag is 1 and the key file is readable. */
export function albumFeatureReady(env: NodeJS.ProcessEnv = process.env): boolean {
  return albumFlagOn(env) && albumKeyReadable(env);
}

export function albumDisabledStatus(env: NodeJS.ProcessEnv = process.env): 404 | 503 {
  return albumFlagOn(env) ? 503 : 404;
}

export function readAlbumKeyPem(env: NodeJS.ProcessEnv = process.env): string {
  const path = albumKeyPath(env);
  if (!path) throw new Error("key");
  return readFileSync(path, "utf8");
}
