/**
 * Unique, verifiable album card metadata (schema v1).
 * Built separately from the local «Generar carta con apodo» PNG, which stays unsigned.
 */
import {
  ALBUM_SITE,
  HEX64,
  bytesToHex,
  canonicalBytes,
  isUtcDay,
  randomBytes,
  utcDay,
} from "./album-canonical.ts";

export const ALBUM_CARD_SCHEMA_ID = "bitacora-album-card-schema-v1";
export const ALBUM_CARD_LICENSE = "CC BY-NC-SA 4.0";
export const ALBUM_CARD_CREDIT = "bitacorabtc.org";
export const ALBUM_CARD_KINDS = ["card", "commemorative", "country", "monument"] as const;
export const ALBUM_CARD_LANGS = ["es", "pt", "en"] as const;
export const ALBUM_CARD_ID = /^c(0[1-9]|1[0-9]|2[01])$/;
export const ALBUM_COUNTRY_CODE = /^[A-Z]{2}$/;
export const ALBUM_COMMEMORATIVE_ID = /^[a-z0-9-]{1,40}$/;
export const ALBUM_MONUMENT_ID = /^[a-z0-9-]{1,40}$/;

export type AlbumCardKind = (typeof ALBUM_CARD_KINDS)[number];
export type AlbumCardLang = (typeof ALBUM_CARD_LANGS)[number];

export type AlbumCardTraits = {
  family: "base" | "commemorative" | "country" | "monument";
};

export type AlbumCard = {
  v: 1;
  kind: AlbumCardKind;
  site: typeof ALBUM_SITE;
  serial: string;
  salt: string;
  date: string;
  illustrationSha256: string;
  license: typeof ALBUM_CARD_LICENSE;
  credit: typeof ALBUM_CARD_CREDIT;
  edition: number;
  traits: AlbumCardTraits;
  cardId?: string;
  phrase?: string;
  lang?: AlbumCardLang;
  commemorativeId?: string;
  countryCode?: string;
  monumentId?: string;
};

export type AlbumCardInput = {
  kind: AlbumCardKind;
  serial: string;
  salt: string;
  date: string;
  illustrationSha256: string;
  edition?: number;
  traits?: AlbumCardTraits;
  cardId?: string;
  phrase?: string;
  lang?: AlbumCardLang;
  commemorativeId?: string;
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
  "rarity",
  "variant",
] as const;

const FAMILY_FOR_KIND: Record<AlbumCardKind, AlbumCardTraits["family"]> = {
  card: "base",
  commemorative: "commemorative",
  country: "country",
  monument: "monument",
};

export function randomAlbumSerial(random?: (bytes: Uint8Array) => Uint8Array): string {
  return bytesToHex(randomBytes(32, random));
}

export function randomAlbumSalt(random?: (bytes: Uint8Array) => Uint8Array): string {
  return bytesToHex(randomBytes(32, random));
}

export function albumCardDate(now = new Date()): string {
  return utcDay(now);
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
    if (typeof current === "string") {
      const lower = current.toLowerCase();
      if (lower.includes("nft") || lower.includes("token")) throw new Error("forbidden");
      continue;
    }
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

function parseTraits(value: unknown, kind: AlbumCardKind): AlbumCardTraits {
  if (value === null || typeof value !== "object" || Array.isArray(value))
    throw new Error("traits");
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 1 || keys[0] !== "family") throw new Error("traits");
  const family = record.family;
  if (family !== FAMILY_FOR_KIND[kind]) throw new Error("traits");
  return { family: FAMILY_FOR_KIND[kind] };
}

function optionalString(record: Record<string, unknown>, key: string): string | undefined {
  if (!(key in record)) return undefined;
  const value = record[key];
  if (typeof value !== "string") throw new Error(key);
  return value;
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
  const salt = assertHex64(record.salt, "salt");
  if (typeof record.date !== "string" || !isUtcDay(record.date)) throw new Error("date");
  const illustrationSha256 = assertHex64(record.illustrationSha256, "illustrationSha256");
  if (record.license !== ALBUM_CARD_LICENSE) throw new Error("license");
  if (record.credit !== ALBUM_CARD_CREDIT) throw new Error("credit");
  if (
    typeof record.edition !== "number" ||
    !Number.isInteger(record.edition) ||
    record.edition < 1 ||
    record.edition > 999
  ) {
    throw new Error("edition");
  }
  const traits = parseTraits(record.traits, kind);

  const card: AlbumCard = {
    v: 1,
    kind,
    site: ALBUM_SITE,
    serial,
    salt,
    date: record.date,
    illustrationSha256,
    license: ALBUM_CARD_LICENSE,
    credit: ALBUM_CARD_CREDIT,
    edition: record.edition,
    traits,
  };

  const allowed = new Set([
    "v",
    "kind",
    "site",
    "serial",
    "salt",
    "date",
    "illustrationSha256",
    "license",
    "credit",
    "edition",
    "traits",
  ]);

  if (kind === "card") {
    allowed.add("cardId");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.cardId !== "string" || !ALBUM_CARD_ID.test(record.cardId))
      throw new Error("cardId");
    if (
      typeof record.phrase !== "string" ||
      phraseLength(record.phrase) < 1 ||
      phraseLength(record.phrase) > 200
    ) {
      throw new Error("phrase");
    }
    if (record.phrase !== record.phrase.normalize("NFC")) throw new Error("nfc");
    if (record.lang !== "es" && record.lang !== "pt" && record.lang !== "en")
      throw new Error("lang");
    card.cardId = record.cardId;
    card.phrase = record.phrase;
    card.lang = record.lang;
  } else if (kind === "commemorative") {
    allowed.add("commemorativeId");
    allowed.add("phrase");
    allowed.add("lang");
    if (
      typeof record.commemorativeId !== "string" ||
      !ALBUM_COMMEMORATIVE_ID.test(record.commemorativeId)
    ) {
      throw new Error("commemorativeId");
    }
    card.commemorativeId = record.commemorativeId;
    attachOptionalPhrase(record, card);
  } else if (kind === "country") {
    allowed.add("countryCode");
    allowed.add("phrase");
    allowed.add("lang");
    if (typeof record.countryCode !== "string" || !ALBUM_COUNTRY_CODE.test(record.countryCode)) {
      throw new Error("countryCode");
    }
    card.countryCode = record.countryCode;
    attachOptionalPhrase(record, card);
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
    attachOptionalPhrase(record, card);
  }

  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error("unknown");
  }
  if ("cardId" in record && kind !== "card") throw new Error("cardId");
  if ("commemorativeId" in record && kind !== "commemorative") throw new Error("commemorativeId");
  if ("monumentId" in record && kind !== "monument") throw new Error("monumentId");
  if ("countryCode" in record && kind !== "country" && kind !== "monument")
    throw new Error("countryCode");
  return card;
}

function attachOptionalPhrase(record: Record<string, unknown>, card: AlbumCard): void {
  const phrase = optionalString(record, "phrase");
  const lang = optionalString(record, "lang");
  if ((phrase === undefined) !== (lang === undefined)) throw new Error("phrase");
  if (phrase === undefined || lang === undefined) return;
  if (phraseLength(phrase) < 1 || phraseLength(phrase) > 200) throw new Error("phrase");
  if (phrase !== phrase.normalize("NFC")) throw new Error("nfc");
  if (lang !== "es" && lang !== "pt" && lang !== "en") throw new Error("lang");
  card.phrase = phrase;
  card.lang = lang;
}

export function buildAlbumCard(input: AlbumCardInput): AlbumCard {
  const kind = input.kind;
  const draft: Record<string, unknown> = {
    v: 1,
    kind,
    site: ALBUM_SITE,
    serial: input.serial,
    salt: input.salt,
    date: input.date,
    illustrationSha256: input.illustrationSha256,
    license: ALBUM_CARD_LICENSE,
    credit: ALBUM_CARD_CREDIT,
    edition: input.edition ?? 1,
    traits: input.traits ?? { family: FAMILY_FOR_KIND[kind] },
  };
  if (input.cardId !== undefined) draft.cardId = input.cardId;
  if (input.phrase !== undefined) draft.phrase = input.phrase;
  if (input.lang !== undefined) draft.lang = input.lang;
  if (input.commemorativeId !== undefined) draft.commemorativeId = input.commemorativeId;
  if (input.countryCode !== undefined) draft.countryCode = input.countryCode;
  if (input.monumentId !== undefined) draft.monumentId = input.monumentId;
  return parseAlbumCard(draft);
}

export function canonicalAlbumCardBytes(card: AlbumCard | unknown): Uint8Array {
  return canonicalBytes(parseAlbumCard(card));
}

export function albumCardFields(bytes: Uint8Array): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
}
