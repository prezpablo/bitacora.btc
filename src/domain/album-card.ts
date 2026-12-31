/**
 * Unique, verifiable album leaf schema v1.1.
 * Built separately from the local «Generar carta con apodo» PNG, which stays unsigned.
 * Licence and credit live in the catalog, bound by illustrationSha256, not in the hashed leaf.
 */
import { ALBUM_SITE, HEX64, bytesToHex, canonicalBytes, randomBytes } from "./album-canonical.ts";

export const ALBUM_LEAF_SCHEMA_ID = "bitacora-album-leaf-schema-v1";
export const ALBUM_CARD_KINDS = ["card", "commemorative", "country", "monument"] as const;
export const ALBUM_CARD_LANGS = ["es", "pt", "en"] as const;
export const ALBUM_CARD_ID = /^c(0[1-9]|1[0-9]|2[01])$/;
export const ALBUM_COUNTRY_CODE = /^[A-Z]{2}$/;
export const ALBUM_MILESTONE_ID = /^[a-z0-9-]{1,40}$/;
export const ALBUM_MONUMENT_ID = /^[a-z0-9-]{1,40}$/;

export type AlbumCardKind = (typeof ALBUM_CARD_KINDS)[number];
export type AlbumCardLang = (typeof ALBUM_CARD_LANGS)[number];

export type AlbumCard = {
  v: 1;
  kind: AlbumCardKind;
  site: typeof ALBUM_SITE;
  serial: string;
  edition: number;
  illustrationSha256: string;
  cardId?: string;
  phrase?: string;
  lang?: AlbumCardLang;
  milestoneId?: string;
  countryCode?: string;
  monumentId?: string;
};

export type AlbumCardInput = {
  kind: AlbumCardKind;
  serial: string;
  illustrationSha256: string;
  edition?: number;
  cardId?: string;
  phrase?: string;
  lang?: AlbumCardLang;
  milestoneId?: string;
  countryCode?: string;
  monumentId?: string;
};

const FORBIDDEN_KEYS = [
  "nickname",
  "nick",
  "name",
  "email",
  "answers",
  "findings",
  "generatedAt",
  "nonce",
  "userAgent",
  "device",
  "ip",
  "timezone",
  "tz",
  "salt",
  "date",
  "license",
  "credit",
  "traits",
  "rarity",
  "variant",
] as const;

export function randomAlbumSerial(random?: (bytes: Uint8Array) => Uint8Array): string {
  return bytesToHex(randomBytes(32, random));
}

function phraseLength(phrase: string): number {
  return [...phrase].length;
}

function assertHex64(value: unknown, field: string): string {
  if (typeof value !== "string" || !HEX64.test(value)) throw new Error(field);
  return value;
}

function assertNoForbidden(record: Record<string, unknown>): void {
  const stack: unknown[] = [record];
  while (stack.length > 0) {
    const current = stack.pop();
    if (current === null || typeof current !== "object") continue;
    if (Array.isArray(current)) {
      stack.push(...current);
      continue;
    }
    for (const [key, value] of Object.entries(current as Record<string, unknown>)) {
      if ((FORBIDDEN_KEYS as readonly string[]).includes(key)) throw new Error("forbidden");
      stack.push(value);
    }
  }
}

function optionalString(record: Record<string, unknown>, key: string): string | undefined {
  if (!(key in record)) return undefined;
  const value = record[key];
  if (typeof value !== "string") throw new Error(key);
  return value;
}

function attachPhrase(record: Record<string, unknown>, card: AlbumCard, required: boolean): void {
  const phrase = optionalString(record, "phrase");
  const lang = optionalString(record, "lang");
  if (required) {
    if (typeof phrase !== "string" || phraseLength(phrase) < 1 || phraseLength(phrase) > 200) {
      throw new Error("phrase");
    }
    if (phrase !== phrase.normalize("NFC")) throw new Error("nfc");
    if (lang !== "es" && lang !== "pt" && lang !== "en") throw new Error("lang");
    card.phrase = phrase;
    card.lang = lang;
    return;
  }
  if ((phrase === undefined) !== (lang === undefined)) throw new Error("phrase");
  if (phrase === undefined || lang === undefined) return;
  if (phraseLength(phrase) < 1 || phraseLength(phrase) > 200) throw new Error("phrase");
  if (phrase !== phrase.normalize("NFC")) throw new Error("nfc");
  if (lang !== "es" && lang !== "pt" && lang !== "en") throw new Error("lang");
  card.phrase = phrase;
  card.lang = lang;
}

/** Parse and reject unknown, missing, null or privacy-sensitive fields. */
export function parseAlbumCard(value: unknown): AlbumCard {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("card");
  const record = value as Record<string, unknown>;
  assertNoForbidden(record);
  if (record.v !== 1) throw new Error("v");
  if (record.site !== ALBUM_SITE) throw new Error("site");
  if (
    typeof record.kind !== "string" ||
    !(ALBUM_CARD_KINDS as readonly string[]).includes(record.kind)
  ) {
    throw new Error("kind");
  }
  const kind = record.kind as AlbumCardKind;
  const serial = assertHex64(record.serial, "serial");
  const illustrationSha256 = assertHex64(record.illustrationSha256, "illustrationSha256");
  if (
    typeof record.edition !== "number" ||
    !Number.isInteger(record.edition) ||
    record.edition < 1 ||
    record.edition > 999
  ) {
    throw new Error("edition");
  }

  const card: AlbumCard = {
    v: 1,
    kind,
    site: ALBUM_SITE,
    serial,
    edition: record.edition,
    illustrationSha256,
  };

  const allowed = new Set(["v", "kind", "site", "serial", "edition", "illustrationSha256"]);

  if (kind === "card") {
    allowed.add("cardId");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.cardId !== "string" || !ALBUM_CARD_ID.test(record.cardId))
      throw new Error("cardId");
    card.cardId = record.cardId;
    attachPhrase(record, card, true);
  } else if (kind === "commemorative") {
    allowed.add("milestoneId");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.milestoneId !== "string" || !ALBUM_MILESTONE_ID.test(record.milestoneId)) {
      throw new Error("milestoneId");
    }
    card.milestoneId = record.milestoneId;
    attachPhrase(record, card, false);
  } else if (kind === "country") {
    allowed.add("countryCode");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.countryCode !== "string" || !ALBUM_COUNTRY_CODE.test(record.countryCode)) {
      throw new Error("countryCode");
    }
    card.countryCode = record.countryCode;
    attachPhrase(record, card, false);
  } else {
    allowed.add("monumentId");
    allowed.add("countryCode");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.monumentId !== "string" || !ALBUM_MONUMENT_ID.test(record.monumentId)) {
      throw new Error("monumentId");
    }
    if (typeof record.countryCode !== "string" || !ALBUM_COUNTRY_CODE.test(record.countryCode)) {
      throw new Error("countryCode");
    }
    card.monumentId = record.monumentId;
    card.countryCode = record.countryCode;
    attachPhrase(record, card, false);
  }

  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error("unknown");
  }
  if ("cardId" in record && kind !== "card") throw new Error("cardId");
  if ("milestoneId" in record && kind !== "commemorative") throw new Error("milestoneId");
  if ("monumentId" in record && kind !== "monument") throw new Error("monumentId");
  if ("countryCode" in record && kind !== "country" && kind !== "monument")
    throw new Error("countryCode");
  if ("phrase" in record !== "lang" in record) throw new Error("phrase");
  return card;
}

export function buildAlbumCard(input: AlbumCardInput): AlbumCard {
  const draft: Record<string, unknown> = {
    v: 1,
    kind: input.kind,
    site: ALBUM_SITE,
    serial: input.serial,
    edition: input.edition ?? 1,
    illustrationSha256: input.illustrationSha256,
  };
  if (input.cardId !== undefined) draft.cardId = input.cardId;
  if (input.phrase !== undefined) draft.phrase = input.phrase;
  if (input.lang !== undefined) draft.lang = input.lang;
  if (input.milestoneId !== undefined) draft.milestoneId = input.milestoneId;
  if (input.countryCode !== undefined) draft.countryCode = input.countryCode;
  if (input.monumentId !== undefined) draft.monumentId = input.monumentId;
  return parseAlbumCard(draft);
}

export function canonicalAlbumCardBytes(card: AlbumCard | unknown): Uint8Array {
  return canonicalBytes(parseAlbumCard(card));
}

export function canonicalAlbumCardJson(card: AlbumCard | unknown): string {
  return new TextDecoder().decode(canonicalAlbumCardBytes(card));
}

export function albumCardFields(bytes: Uint8Array): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
}
