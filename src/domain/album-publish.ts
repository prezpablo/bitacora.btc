/** Published album manifest file bytes: wrapper keys manifest, signature, trailing newline. */
import { canonicalJson, utf8Bytes } from "./album-canonical.ts";
import { parseAlbumManifest, type AlbumManifest } from "./album-manifest.ts";

export function publishedManifestText(
  manifest: AlbumManifest | unknown,
  signatureHex: string,
): string {
  if (!/^[0-9a-f]{128}$/.test(signatureHex)) throw new Error("signature");
  const parsed = parseAlbumManifest(manifest);
  return `{"manifest":${canonicalJson(parsed)},"signature":${JSON.stringify(signatureHex)}}\n`;
}

export function publishedManifestBytes(
  manifest: AlbumManifest | unknown,
  signatureHex: string,
): Uint8Array {
  return utf8Bytes(publishedManifestText(manifest, signatureHex));
}

export function batchFileStem(batch: number): string {
  if (!Number.isInteger(batch) || batch < 1) throw new Error("batch");
  return String(batch).padStart(6, "0");
}
