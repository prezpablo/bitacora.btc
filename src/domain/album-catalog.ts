/**
 * Static album catalog metadata. Licence and credit are bound by cardId and
 * illustrationSha256, and appear in downloadable card info, outside the hashed leaf.
 */
import { HEX64 } from "./album-canonical.ts";
import { ALBUM_CARD_ID, parseAlbumCard, type AlbumCard } from "./album-card.ts";

export const ALBUM_CARD_LICENSE = "CC BY-NC-SA 4.0";
export const ALBUM_CARD_CREDIT = "bitacorabtc.org";

export type AlbumCatalogArt = {
  cardId: string;
  image: string;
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

/** SHA-256 of the published illustration files under public/repaso/v/. */
export const ALBUM_CATALOG_CARDS: readonly AlbumCatalogArt[] = [
  art(
    "c01",
    "/repaso/v/02.jpg",
    "a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61",
  ),
  art(
    "c02",
    "/repaso/v/04.jpg",
    "f4b8c29ce7ee6ae778f1d188a1d7d24a9b0b95780254b70751cf0298c7ad815a",
  ),
  art(
    "c03",
    "/repaso/v/10.jpg",
    "02950f7348097e76f337b14e9d285a8c24804b2dab1e6f1793e7872da37784a7",
  ),
  art(
    "c04",
    "/repaso/v/13.jpg",
    "c206df3a5573026536d8efc3de8f250f14382ff26f24074ce16dc00e6ca1d259",
  ),
  art(
    "c05",
    "/repaso/v/03.jpg",
    "ec9da1fd48a8d9e73410c5a802bd23e1a66480f70e7d22c120865da6f865b7d2",
  ),
  art(
    "c06",
    "/repaso/v/14.jpg",
    "78c33cfcac9e0970af994e262c6b3aeb81faf00c2d969737cadf89856202e16f",
  ),
  art(
    "c07",
    "/repaso/v/05.jpg",
    "f227f2d64b80e9084eee788c21ad73ae763b4705aa3beb489ab9bd40a68f3dbc",
  ),
  art(
    "c08",
    "/repaso/v/18.jpg",
    "3a42a20678bde5c485c664ad29d72c5a0ce879e67952f2c2574427c86b5d86ac",
  ),
  art(
    "c09",
    "/repaso/v/01.jpg",
    "304d571b871cbd55d6149ecad3a0934b5da65157c88bc2948fc27159b3209a1e",
  ),
  art(
    "c10",
    "/repaso/v/06.jpg",
    "051cd21a621c0d053a2b5c4548c90600f749e3399e9f02d2fd0ee47c3a631522",
  ),
  art(
    "c11",
    "/repaso/v/08.jpg",
    "a5c4d539679e99b9bc61695f0fad39806d4d4bbe0f3f2c8b7cf8f6f8b2f76663",
  ),
  art(
    "c12",
    "/repaso/v/07.jpg",
    "7cd6d20a13dbd02b43a169e413894b686a01efb595719d0e79c0cb267aefc362",
  ),
  art(
    "c13",
    "/repaso/v/11.jpg",
    "85c6644875c7619d411b5b9645c22dadd8a940ad811503f0cb1f61e981726998",
  ),
  art(
    "c14",
    "/repaso/v/09.jpg",
    "79349980f183c2263198da769c672218462984cdba4214d807be801efb8f5a6f",
  ),
  art(
    "c15",
    "/repaso/v/15.jpg",
    "fca8eea791f77b0966eea0c09dfb37979b768086c27a742bc37a771f945a1a50",
  ),
  art(
    "c16",
    "/repaso/v/16.jpg",
    "f380a78178625bf6364a95432bf0518b37af1c23fee73e5d6fa4ce860dfca59a",
  ),
  art(
    "c17",
    "/repaso/v/17.jpg",
    "0f13dadf955a36591446a5ae042e37cd16e452bb825ed0909c7ee73c4b6e4a9c",
  ),
  art(
    "c18",
    "/repaso/v/18.jpg",
    "3a42a20678bde5c485c664ad29d72c5a0ce879e67952f2c2574427c86b5d86ac",
  ),
  art(
    "c19",
    "/repaso/v/19.jpg",
    "9c38a8fe25b3165be31ca3398fc8755858279196b060877a9a743d1312fcfa24",
  ),
  art(
    "c20",
    "/repaso/v/20.jpg",
    "b24ff37ec9b1a2b675e119b3baed11df0aa81536b13906d585102bd406f347e5",
  ),
  art(
    "c21",
    "/repaso/v/21.jpg",
    "77ee7b8bcdc2673229db3a8a6589f57461deb61846a5ff26ac04197c5211b838",
  ),
];

const BY_CARD = new Map(ALBUM_CATALOG_CARDS.map((row) => [row.cardId, row]));
const BY_HASH = new Map(ALBUM_CATALOG_CARDS.map((row) => [row.illustrationSha256, row]));

function art(cardId: string, image: string, illustrationSha256: string): AlbumCatalogArt {
  return {
    cardId,
    image,
    illustrationSha256,
    license: ALBUM_CARD_LICENSE,
    credit: ALBUM_CARD_CREDIT,
  };
}

export function catalogArtForCard(cardId: string): AlbumCatalogArt {
  if (!ALBUM_CARD_ID.test(cardId)) throw new Error("cardId");
  const row = BY_CARD.get(cardId);
  if (!row) throw new Error("cardId");
  return row;
}

export function catalogArtForIllustration(illustrationSha256: string): AlbumCatalogArt {
  if (!HEX64.test(illustrationSha256)) throw new Error("illustrationSha256");
  const row = BY_HASH.get(illustrationSha256);
  if (!row) throw new Error("illustrationSha256");
  return row;
}

export function albumCardDownloadInfo(leaf: unknown): AlbumCardDownloadInfo {
  const parsed = parseAlbumCard(leaf);
  const artRow =
    parsed.kind === "card" && parsed.cardId
      ? catalogArtForCard(parsed.cardId)
      : catalogArtForIllustration(parsed.illustrationSha256);
  if (artRow.illustrationSha256 !== parsed.illustrationSha256)
    throw new Error("illustrationSha256");
  return {
    leaf: parsed,
    illustrationSha256: artRow.illustrationSha256,
    license: artRow.license,
    credit: artRow.credit,
  };
}
