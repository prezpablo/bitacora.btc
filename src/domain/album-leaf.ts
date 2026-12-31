/**
 * SPEC leaf v1 used by the TEST-ONLY golden vectors.
 * Unique cards use `album-card.ts` (kinds commemorative/country/monument, plus salt, day, licence).
 */
import { ALBUM_SITE, HEX64, canonicalBytes, canonicalJson } from "./album-canonical.ts";

export const ALBUM_SPEC_LEAF_SCHEMA_ID = "bitacora-album-leaf-schema-v1";
export const ALBUM_SPEC_LEAF_KINDS = ["card", "milestone", "country-special"] as const;

export type AlbumSpecLeafKind = (typeof ALBUM_SPEC_LEAF_KINDS)[number];

export type AlbumSpecLeaf = {
  v: 1;
  kind: AlbumSpecLeafKind;
  site: typeof ALBUM_SITE;
  cardId: string;
  edition: number;
  serial: string;
  phrase: string;
  lang: "es" | "pt" | "en";
  illustrationSha256: string;
  countryCode?: string;
  milestoneId?: string;
};

const CARD_ID = /^c(0[1-9]|1[0-9]|2[01])$/;
const MILESTONE_ID = /^[a-z0-9-]{1,40}$/;
const COUNTRY = /^[A-Z]{2}$/;

function phraseLength(phrase: string): number {
  return [...phrase].length;
}

export function parseAlbumSpecLeaf(value: unknown): AlbumSpecLeaf {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("leaf");
  const record = value as Record<string, unknown>;
  if (record.v !== 1) throw new Error("v");
  if (record.site !== ALBUM_SITE) throw new Error("site");
  if (
    typeof record.kind !== "string" ||
    !(ALBUM_SPEC_LEAF_KINDS as readonly string[]).includes(record.kind)
  ) {
    throw new Error("kind");
  }
  const kind = record.kind as AlbumSpecLeafKind;
  if (typeof record.cardId !== "string" || !CARD_ID.test(record.cardId)) throw new Error("cardId");
  if (
    typeof record.edition !== "number" ||
    !Number.isInteger(record.edition) ||
    record.edition < 1 ||
    record.edition > 999
  ) {
    throw new Error("edition");
  }
  if (typeof record.serial !== "string" || !HEX64.test(record.serial)) throw new Error("serial");
  if (
    typeof record.phrase !== "string" ||
    phraseLength(record.phrase) < 1 ||
    phraseLength(record.phrase) > 200
  ) {
    throw new Error("phrase");
  }
  if (record.phrase !== record.phrase.normalize("NFC")) throw new Error("nfc");
  if (record.lang !== "es" && record.lang !== "pt" && record.lang !== "en") throw new Error("lang");
  if (typeof record.illustrationSha256 !== "string" || !HEX64.test(record.illustrationSha256)) {
    throw new Error("illustrationSha256");
  }

  const allowed = new Set([
    "v",
    "kind",
    "site",
    "cardId",
    "edition",
    "serial",
    "phrase",
    "lang",
    "illustrationSha256",
  ]);
  const leaf: AlbumSpecLeaf = {
    v: 1,
    kind,
    site: ALBUM_SITE,
    cardId: record.cardId,
    edition: record.edition,
    serial: record.serial,
    phrase: record.phrase,
    lang: record.lang,
    illustrationSha256: record.illustrationSha256,
  };

  if (kind === "country-special") {
    allowed.add("countryCode");
    if (typeof record.countryCode !== "string" || !COUNTRY.test(record.countryCode))
      throw new Error("countryCode");
    leaf.countryCode = record.countryCode;
  } else if ("countryCode" in record) {
    throw new Error("countryCode");
  }

  if (kind === "milestone") {
    allowed.add("milestoneId");
    if (typeof record.milestoneId !== "string" || !MILESTONE_ID.test(record.milestoneId))
      throw new Error("milestoneId");
    leaf.milestoneId = record.milestoneId;
  } else if ("milestoneId" in record) {
    throw new Error("milestoneId");
  }

  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error("unknown");
  }
  return leaf;
}

export function canonicalAlbumSpecLeafBytes(leaf: unknown): Uint8Array {
  return canonicalBytes(parseAlbumSpecLeaf(leaf));
}

export function canonicalAlbumSpecLeafJson(leaf: unknown): string {
  return canonicalJson(parseAlbumSpecLeaf(leaf));
}
