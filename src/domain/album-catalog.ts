/**
 * Static album catalog metadata. Licence and credit are bound by illustrationSha256
 * and appear in downloadable card info, outside the hashed leaf.
 */
import { HEX64 } from "./album-canonical.ts";
import { parseAlbumCard, type AlbumCard } from "./album-card.ts";

export const ALBUM_CARD_LICENSE = "CC BY-NC-SA 4.0";
export const ALBUM_CARD_CREDIT = "bitacorabtc.org";

export type AlbumCatalogArt = {
  illustrationSha256: string;
  license: typeof ALBUM_CARD_LICENSE;
  credit: typeof ALBUM_CARD_CREDIT;
};

export type AlbumCardDownloadInfo = {
  leaf: AlbumCard;
  illustrationSha256: string;
  license: typeof ALBUM_CARD_LICENSE;
  credit: typeof ALBUM_CARD_CREDIT;
};

export function catalogArtForIllustration(illustrationSha256: string): AlbumCatalogArt {
  if (!HEX64.test(illustrationSha256)) throw new Error("illustrationSha256");
  return {
    illustrationSha256,
    license: ALBUM_CARD_LICENSE,
    credit: ALBUM_CARD_CREDIT,
  };
}

export function albumCardDownloadInfo(leaf: unknown): AlbumCardDownloadInfo {
  const parsed = parseAlbumCard(leaf);
  const art = catalogArtForIllustration(parsed.illustrationSha256);
  if (art.illustrationSha256 !== parsed.illustrationSha256) throw new Error("illustrationSha256");
  return {
    leaf: parsed,
    illustrationSha256: art.illustrationSha256,
    license: art.license,
    credit: art.credit,
  };
}
