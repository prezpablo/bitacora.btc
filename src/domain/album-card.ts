/**
 * Issued album card and leaf v2. The server signs a catalog-built card.
 * The browser adds a private serial. Licence, credit, lang and phrase stay in the catalog.
 * The local nickname PNG stays unsigned and is never hashed.
 */
import {
  ALBUM_SITE,
  HEX16,
  HEX64,
  bytesToHex,
  canonicalBytes,
  isUtcDay,
  randomBytes,
  taggedBytes,
} from "./album-canonical.ts";

export const ALBUM_LEAF_SCHEMA_ID = "bitacora-album-leaf-schema-v2";
export const ALBUM_LEAF_SCHEMA_ID_V1 = "bitacora-album-leaf-schema-v1";
export const ALBUM_CARD_SIG_TAG = "bitacora/album/card-sig/v1";
export const ALBUM_CARD_KINDS = ["card", "commemorative", "country", "monument"] as const;
export const ALBUM_CARD_ID = /^c(0[1-9]|1[0-9]|2[01])$/;
export const ALBUM_COMMEMORATIVE_CARD_ID = /^m-[a-z0-9-]{1,40}$/;
export const ALBUM_COUNTRY_CARD_ID = /^p-[a-z]{2}$/;
export const ALBUM_MONUMENT_CARD_ID = /^n-[a-z0-9-]{1,40}$/;
export const ALBUM_COUNTRY_CODE = /^[A-Z]{2}$/;
export const ALBUM_MILESTONE_ID = /^[a-z0-9-]{1,40}$/;
export const ALBUM_MONUMENT_ID = /^[a-z0-9-]{1,40}$/;
export const HEX32 = /^[0-9a-f]{32}$/;
export const HEX128 = /^[0-9a-f]{128}$/;

export type AlbumCardKind = (typeof ALBUM_CARD_KINDS)[number];

export type IssuedAlbumCard = {
  v: 1;
  site: typeof ALBUM_SITE;
  kind: AlbumCardKind;
  cardId: string;
  edition: number;
  illustrationSha256: string;
  nonce: string;
  issuedDay: string;
  keyId: string;
  milestoneId?: string;
  countryCode?: string;
  monumentId?: string;
};

export type AlbumLeafV2 = {
  v: 2;
  site: typeof ALBUM_SITE;
  card: IssuedAlbumCard;
  cardSig: string;
  serial: string;
};

export type AlbumIssueRequest = {
  cardId: string;
  kind: AlbumCardKind;
};

const FORBIDDEN_KEYS = [
  "nickname",
  "nick",
  "name",
  "email",
  "answers",
  "findings",
  "generatedAt",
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
  "lang",
  "phrase",
  "batch",
] as const;

export function randomAlbumSerial(random?: (bytes: Uint8Array) => Uint8Array): string {
  return bytesToHex(randomBytes(32, random));
}

export function randomAlbumNonce(random?: (bytes: Uint8Array) => Uint8Array): string {
  return bytesToHex(randomBytes(16, random));
}

function assertHex(value: unknown, field: string, re: RegExp): string {
  if (typeof value !== "string" || !re.test(value)) throw new Error(field);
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

export function cardIdMatchesKind(cardId: string, kind: AlbumCardKind): boolean {
  if (kind === "card") return ALBUM_CARD_ID.test(cardId);
  if (kind === "commemorative") return ALBUM_COMMEMORATIVE_CARD_ID.test(cardId);
  if (kind === "country") return ALBUM_COUNTRY_CARD_ID.test(cardId);
  return ALBUM_MONUMENT_CARD_ID.test(cardId);
}

/** Parse the issued card the server signs. Rejects lang, phrase, serial and unknown fields. */
export function parseIssuedCard(value: unknown): IssuedAlbumCard {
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
  if (typeof record.cardId !== "string" || !cardIdMatchesKind(record.cardId, kind)) {
    throw new Error("cardId");
  }
  if (
    typeof record.edition !== "number" ||
    !Number.isInteger(record.edition) ||
    record.edition < 1 ||
    record.edition > 999
  ) {
    throw new Error("edition");
  }
  const card: IssuedAlbumCard = {
    v: 1,
    site: ALBUM_SITE,
    kind,
    cardId: record.cardId,
    edition: record.edition,
    illustrationSha256: assertHex(record.illustrationSha256, "illustrationSha256", HEX64),
    nonce: assertHex(record.nonce, "nonce", HEX32),
    issuedDay:
      typeof record.issuedDay === "string" && isUtcDay(record.issuedDay) ? record.issuedDay : "",
    keyId: assertHex(record.keyId, "keyId", HEX16),
  };
  if (!card.issuedDay) throw new Error("issuedDay");

  const allowed = new Set([
    "v",
    "site",
    "kind",
    "cardId",
    "edition",
    "illustrationSha256",
    "nonce",
    "issuedDay",
    "keyId",
  ]);

  if (kind === "commemorative") {
    allowed.add("milestoneId");
    if (typeof record.milestoneId !== "string" || !ALBUM_MILESTONE_ID.test(record.milestoneId)) {
      throw new Error("milestoneId");
    }
    card.milestoneId = record.milestoneId;
  } else if (kind === "country") {
    allowed.add("countryCode");
    if (typeof record.countryCode !== "string" || !ALBUM_COUNTRY_CODE.test(record.countryCode)) {
      throw new Error("countryCode");
    }
    card.countryCode = record.countryCode;
  } else if (kind === "monument") {
    allowed.add("monumentId");
    allowed.add("countryCode");
    if (typeof record.monumentId !== "string" || !ALBUM_MONUMENT_ID.test(record.monumentId)) {
      throw new Error("monumentId");
    }
    if (typeof record.countryCode !== "string" || !ALBUM_COUNTRY_CODE.test(record.countryCode)) {
      throw new Error("countryCode");
    }
    card.monumentId = record.monumentId;
    card.countryCode = record.countryCode;
  }

  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error("unknown");
  }
  if ("milestoneId" in record && kind !== "commemorative") throw new Error("milestoneId");
  if ("monumentId" in record && kind !== "monument") throw new Error("monumentId");
  if ("countryCode" in record && kind !== "country" && kind !== "monument") {
    throw new Error("countryCode");
  }
  return card;
}

export function canonicalIssuedCardBytes(card: IssuedAlbumCard | unknown): Uint8Array {
  return canonicalBytes(parseIssuedCard(card));
}

export function canonicalIssuedCardJson(card: IssuedAlbumCard | unknown): string {
  return new TextDecoder().decode(canonicalIssuedCardBytes(card));
}

export function cardSigInput(cardBytes: Uint8Array): Uint8Array {
  return taggedBytes(ALBUM_CARD_SIG_TAG, cardBytes);
}

/** Leaf v1 is unsupported. Verifiers must report legacy rather than guess. */
export function parseAlbumLeaf(value: unknown): AlbumLeafV2 {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("leaf");
  const record = value as Record<string, unknown>;
  if (record.v === 1) throw new Error("legacy");
  assertNoForbidden(record);
  if (record.v !== 2) throw new Error("v");
  if (record.site !== ALBUM_SITE) throw new Error("site");
  const card = parseIssuedCard(record.card);
  if (card.site !== record.site) throw new Error("site");
  const leaf: AlbumLeafV2 = {
    v: 2,
    site: ALBUM_SITE,
    card,
    cardSig: assertHex(record.cardSig, "cardSig", HEX128),
    serial: assertHex(record.serial, "serial", HEX64),
  };
  const allowed = new Set(["v", "site", "card", "cardSig", "serial"]);
  for (const key of Object.keys(record)) {
    if (!allowed.has(key)) throw new Error("unknown");
  }
  return leaf;
}

export function canonicalAlbumLeafBytes(leaf: AlbumLeafV2 | unknown): Uint8Array {
  return canonicalBytes(parseAlbumLeaf(leaf));
}

export function canonicalAlbumLeafJson(leaf: AlbumLeafV2 | unknown): string {
  return new TextDecoder().decode(canonicalAlbumLeafBytes(leaf));
}

export function albumLeafFields(bytes: Uint8Array): Record<string, unknown> {
  return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
}

/**
 * Parse a JSON object and reject duplicate keys. JSON.parse keeps the last value,
 * which would hide an extra field smuggled beside a repeated key.
 */
export function parseJsonObjectNoDupes(text: string): Record<string, unknown> {
  const parsed = JSON.parse(text) as unknown;
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed))
    throw new Error("json");
  assertNoDuplicateKeys(text);
  return parsed as Record<string, unknown>;
}

/** Decode one JSON escape so "card\\u0049d" and "cardId" compare as the same key. */
function decodeJsonEscape(text: string, index: number): string {
  const esc = text[index];
  if (esc === undefined) throw new Error("json");
  if (esc === "u") {
    const hex = text.slice(index + 1, index + 5);
    if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new Error("json");
    return String.fromCharCode(Number.parseInt(hex, 16));
  }
  const simple: Record<string, string> = {
    '"': '"',
    "\\": "\\",
    "/": "/",
    b: "\b",
    f: "\f",
    n: "\n",
    r: "\r",
    t: "\t",
  };
  const decoded = simple[esc];
  if (decoded === undefined) throw new Error("json");
  return decoded;
}

function assertNoDuplicateKeys(text: string): void {
  let i = 0;
  const skipWs = () => {
    while (
      i < text.length &&
      (text[i] === " " || text[i] === "\n" || text[i] === "\r" || text[i] === "\t")
    ) {
      i += 1;
    }
  };
  const parseString = (): string => {
    if (text[i] !== '"') throw new Error("json");
    i += 1;
    let out = "";
    while (i < text.length) {
      const ch = text[i]!;
      if (ch === '"') {
        i += 1;
        return out;
      }
      if (ch === "\\") {
        i += 1;
        out += decodeJsonEscape(text, i);
        i += text[i] === "u" ? 5 : 1;
        continue;
      }
      out += ch;
      i += 1;
    }
    throw new Error("json");
  };
  const parseValue = (): void => {
    skipWs();
    const ch = text[i];
    if (ch === "{") {
      i += 1;
      skipWs();
      const seen = new Set<string>();
      if (text[i] === "}") {
        i += 1;
        return;
      }
      while (i < text.length) {
        skipWs();
        const key = parseString();
        if (seen.has(key)) throw new Error("duplicate");
        seen.add(key);
        skipWs();
        if (text[i] !== ":") throw new Error("json");
        i += 1;
        parseValue();
        skipWs();
        if (text[i] === ",") {
          i += 1;
          continue;
        }
        if (text[i] === "}") {
          i += 1;
          return;
        }
        throw new Error("json");
      }
      throw new Error("json");
    }
    if (ch === "[") {
      i += 1;
      skipWs();
      if (text[i] === "]") {
        i += 1;
        return;
      }
      while (i < text.length) {
        parseValue();
        skipWs();
        if (text[i] === ",") {
          i += 1;
          continue;
        }
        if (text[i] === "]") {
          i += 1;
          return;
        }
        throw new Error("json");
      }
      throw new Error("json");
    }
    if (ch === '"') {
      parseString();
      return;
    }
    while (i < text.length && !",]} \n\r\t".includes(text[i]!)) i += 1;
  };
  skipWs();
  parseValue();
}

export function parseAlbumIssueRequest(value: unknown): AlbumIssueRequest {
  if (value === null || typeof value !== "object" || Array.isArray(value)) throw new Error("body");
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.length !== 2 || !("cardId" in record) || !("kind" in record)) throw new Error("body");
  if (typeof record.cardId !== "string" || typeof record.kind !== "string") throw new Error("body");
  if (!(ALBUM_CARD_KINDS as readonly string[]).includes(record.kind)) throw new Error("kind");
  const kind = record.kind as AlbumCardKind;
  if (!cardIdMatchesKind(record.cardId, kind)) throw new Error("cardId");
  return { cardId: record.cardId, kind };
}
