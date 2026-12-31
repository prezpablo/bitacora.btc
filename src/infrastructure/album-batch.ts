import { createHash, randomBytes } from "node:crypto";
import { bytesToHex, hexToBytes } from "../domain/album-canonical.ts";
import {
  ALBUM_SCHEMA_HASH,
  GENESIS_PREV_MANIFEST_HASH,
  albumManifestHash,
  canonicalManifestBytes,
  manifestSigInput,
  type AlbumManifest,
} from "../domain/album-manifest.ts";
import { albumLeafHash, buildInclusionProof, merkleRoot } from "../domain/album-merkle.ts";
import { serializeDetachedOts } from "../domain/ots-file.ts";
import { batchFileStem, publishedManifestBytes } from "../domain/album-publish.ts";
import { albumFeatureReady } from "./album-enabled.ts";
import { albumSigningKeyId, signAlbumHex } from "./album-sign.ts";
import { albumTx, openAlbumSqlite } from "./album-store.ts";
import { OTS_MIN_CALENDARS, submitOtsCommitment } from "./ots-stamp.ts";

export type AlbumBatchResult =
  | { ok: true; skipped: true; reason: "disabled" | "empty" }
  | { ok: true; skipped: false; batch: number; root: string; count: number }
  | { ok: false; error: string };

export function montevideoCloseAt(now = new Date()): string {
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return `${day}T03:00:00Z`;
}

function sha256(data: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(data).digest());
}

export async function closeAlbumBatch(
  opts: {
    now?: Date;
    fetchImpl?: typeof fetch;
    pem?: string;
  } = {},
): Promise<AlbumBatchResult> {
  if (!opts.pem && !albumFeatureReady()) return { ok: true, skipped: true, reason: "disabled" };

  const pending = openAlbumSqlite()
    .prepare("SELECT leaf_hash FROM album_leaves WHERE status = 'pending' ORDER BY leaf_hash ASC")
    .all()
    .map((row) => String(row.leaf_hash));
  const unique = [...new Set(pending)];
  if (unique.length === 0) return { ok: true, skipped: true, reason: "empty" };

  const last = openAlbumSqlite()
    .prepare("SELECT batch, manifest_hash FROM album_batches ORDER BY batch DESC LIMIT 1")
    .get();
  const batch = last ? Number(last.batch) + 1 : 1;
  const prev = last ? String(last.manifest_hash) : GENESIS_PREV_MANIFEST_HASH;
  const leafHashes = unique.map((hex) => hexToBytes(hex));
  const root = bytesToHex(await merkleRoot(leafHashes));
  const keyId = await albumSigningKeyId(opts.pem);
  const manifest: AlbumManifest = {
    v: 1,
    site: "bitacorabtc.org",
    batch,
    prevManifestHash: prev,
    root,
    count: unique.length,
    closedAt: montevideoCloseAt(opts.now ?? new Date()),
    keyId,
    schemaHash: ALBUM_SCHEMA_HASH,
  };
  const manifestBytes = canonicalManifestBytes(manifest);
  const signatureHex = signAlbumHex(manifestSigInput(manifestBytes), opts.pem);
  const published = publishedManifestBytes(manifest, signatureHex);
  const manifestHash = bytesToHex(await albumManifestHash(manifestBytes, hexToBytes(signatureHex)));
  const fileHash = sha256(published);
  const nonce = randomBytes(16);
  const commitment = sha256(Buffer.concat([fileHash, nonce]));
  const calendars = await submitOtsCommitment(commitment, opts.fetchImpl ?? fetch);
  if (calendars.length < OTS_MIN_CALENDARS) return { ok: false, error: "ots" };

  const ots = serializeDetachedOts({
    fileHash,
    nonce,
    calendars: calendars.map((row) => Uint8Array.from(Buffer.from(row.stamp, "base64"))),
  });

  albumTx((db) => {
    const again = db.prepare("SELECT batch FROM album_batches WHERE batch = ?").get(batch);
    if (again) throw new Error("batch");
    db.prepare(
      `INSERT INTO album_batches(
        batch, manifest_text, signature_hex, manifest_hash, closed_at, file_sha256, nonce_hex,
        calendars_json, ots_pending, ots_upgraded, ots_status
      ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 'pending')`,
    ).run(
      batch,
      new TextDecoder().decode(published),
      signatureHex,
      manifestHash,
      manifest.closedAt,
      bytesToHex(fileHash),
      bytesToHex(nonce),
      JSON.stringify(calendars.map((row) => row.host)),
      Buffer.from(ots),
    );
    const mark = db.prepare(
      "UPDATE album_leaves SET status = 'included', batch = ? WHERE leaf_hash = ?",
    );
    for (const hash of unique) mark.run(batch, hash);
  });

  return { ok: true, skipped: false, batch, root, count: unique.length };
}

export async function proofForLeaf(leafHash: string) {
  const row = openAlbumSqlite()
    .prepare("SELECT leaf_hash, status, batch FROM album_leaves WHERE leaf_hash = ?")
    .get(leafHash);
  if (!row || row.status !== "included" || row.batch == null) return null;
  const hashes = openAlbumSqlite()
    .prepare("SELECT leaf_hash FROM album_leaves WHERE batch = ? ORDER BY leaf_hash ASC")
    .all(Number(row.batch))
    .map((item) => hexToBytes(String(item.leaf_hash)));
  return buildInclusionProof(hashes, hexToBytes(leafHash), Number(row.batch));
}

export { albumLeafHash, batchFileStem };
