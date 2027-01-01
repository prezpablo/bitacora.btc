/** Fetch a block hash by height from two explorers. Height and hash only. */
export const ALBUM_EXPLORERS = [
  "https://mempool.space/api",
  "https://blockstream.info/api",
] as const;
export const ALBUM_EXPLORER_TIMEOUT_MS = 8_000;

async function fetchHash(
  base: string,
  height: number,
  fetchImpl: typeof fetch,
): Promise<string | null> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ALBUM_EXPLORER_TIMEOUT_MS);
  try {
    const res = await fetchImpl(`${base}/block-height/${height}`, {
      method: "GET",
      headers: { Accept: "text/plain" },
      redirect: "error",
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > 128) return null;
    const text = new TextDecoder().decode(buf).trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(text) ? text : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAgreedBlockHash(
  height: number,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  if (!Number.isInteger(height) || height < 0) return null;
  const hashes = await Promise.all(
    ALBUM_EXPLORERS.map((base) => fetchHash(base, height, fetchImpl)),
  );
  if (hashes.some((hash) => !hash)) return null;
  if (hashes[0] !== hashes[1]) return null;
  return hashes[0]!;
}
