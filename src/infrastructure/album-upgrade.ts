import { createHash } from "node:crypto";
import { calendarTimestampUrl, hostAllowed } from "../domain/ots-calendars.ts";
import { BITCOIN_TAG, parseCalendarTimestamp, serializeDetachedOts } from "../domain/ots-file.ts";
import { albumFeatureReady } from "./album-enabled.ts";
import { openAlbumSqlite } from "./album-store.ts";

export const ALBUM_UPGRADE_TIMEOUT_MS = 8_000;
export const ALBUM_UPGRADE_QUEUE_CAP = 32;
export const ALBUM_UPGRADE_BACKOFF_MS = [1_000, 4_000, 16_000] as const;

function sha256(data: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(data).digest());
}

function hasBitcoin(bytes: Uint8Array): boolean {
  outer: for (let i = 0; i <= bytes.length - BITCOIN_TAG.length; i++) {
    for (let j = 0; j < BITCOIN_TAG.length; j++) {
      if (bytes[i + j] !== BITCOIN_TAG[j]) continue outer;
    }
    return true;
  }
  return false;
}

async function fetchUpgrade(
  host: string,
  commitmentHex: string,
  fetchImpl: typeof fetch,
): Promise<Uint8Array | null> {
  if (!hostAllowed(host)) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ALBUM_UPGRADE_TIMEOUT_MS);
  try {
    const res = await fetchImpl(calendarTimestampUrl(host, commitmentHex), {
      method: "GET",
      headers: { Accept: "application/vnd.opentimestamps.v1" },
      redirect: "error",
      signal: ctrl.signal,
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > 8 * 1024) return null;
    parseCalendarTimestamp(buf);
    return buf;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function upgradePendingAlbumProofs(
  opts: { fetchImpl?: typeof fetch } = {},
): Promise<number> {
  if (!albumFeatureReady()) return 0;
  const rows = openAlbumSqlite()
    .prepare(
      "SELECT batch, file_sha256, nonce_hex, calendars_json, ots_status FROM album_batches WHERE ots_status = 'pending' ORDER BY batch ASC LIMIT ?",
    )
    .all(ALBUM_UPGRADE_QUEUE_CAP);
  let upgraded = 0;
  for (const row of rows) {
    const fileHash = Uint8Array.from(Buffer.from(String(row.file_sha256), "hex"));
    const nonce = Uint8Array.from(Buffer.from(String(row.nonce_hex), "hex"));
    const commitmentHex = Buffer.from(sha256(Buffer.concat([fileHash, nonce]))).toString("hex");
    const hosts = JSON.parse(String(row.calendars_json)) as string[];
    const stamps: Uint8Array[] = [];
    for (const host of hosts) {
      let got: Uint8Array | null = null;
      for (const wait of ALBUM_UPGRADE_BACKOFF_MS) {
        got = await fetchUpgrade(host, commitmentHex, opts.fetchImpl ?? fetch);
        if (got) break;
        if (process.env.NODE_ENV !== "test")
          await new Promise((resolve) => setTimeout(resolve, wait));
      }
      if (got) stamps.push(got);
    }
    if (stamps.length === 0) continue;
    const ots = serializeDetachedOts({ fileHash, nonce, calendars: stamps });
    if (!hasBitcoin(ots)) continue;
    openAlbumSqlite()
      .prepare("UPDATE album_batches SET ots_upgraded = ?, ots_status = 'upgraded' WHERE batch = ?")
      .run(Buffer.from(ots), Number(row.batch));
    upgraded += 1;
  }
  return upgraded;
}
