/** Stale chunk after a deploy. Same signals as the router error screen. */
const CHUNK_MISS =
  /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i;

export const CHUNK_RELOAD_KEY = "bitacora-chunk-reload";

function errorText(error: unknown) {
  if (error instanceof Error) return error.message;
  return typeof error === "string" ? error : "";
}

export function isChunkMiss(error: unknown) {
  return CHUNK_MISS.test(errorText(error));
}

type ChunkStore = Pick<Storage, "getItem" | "setItem">;

/**
 * Reload once so a tab from the previous deploy picks up the new chunk.
 * Returns true when this call started a reload. A second call sees the flag and does not reload.
 */
export function reloadOnceForChunk(
  reload: () => void = () => window.location.reload(),
  storage?: ChunkStore | null,
): boolean {
  try {
    const store = storage === undefined ? globalThis.sessionStorage : storage;
    if (store?.getItem(CHUNK_RELOAD_KEY) === "1") return false;
    store?.setItem(CHUNK_RELOAD_KEY, "1");
  } catch {
    /* private mode */
  }
  reload();
  return true;
}
