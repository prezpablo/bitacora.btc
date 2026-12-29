import type { ListingPatch } from "./listing-patch.ts";
import type { MapCsvRow } from "./map-csv.ts";
import { MARKET_ZONE } from "./market-clock.ts";

/** Field keys a community can confirm. Values stay off this record. */
export const VOUCH_FIELD_KEYS = [
  "name",
  "description",
  "address",
  "notes",
  "logo",
  "hours",
  "pays",
  "socials",
  "pin",
] as const;

export type VouchFieldKey = (typeof VOUCH_FIELD_KEYS)[number];

export type VouchMetaEntry = {
  /** Verification instant, UTC milliseconds. */
  at: number;
  fields: VouchFieldKey[];
};

export const VOUCH_META_CAP = 5;

const KEY_SET = new Set<string>(VOUCH_FIELD_KEYS);

export function isVouchFieldKey(raw: string): raw is VouchFieldKey {
  return KEY_SET.has(raw);
}

function cleanFields(raw: unknown): VouchFieldKey[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<VouchFieldKey>();
  const out: VouchFieldKey[] = [];
  for (const item of raw) {
    const key = String(item || "").trim();
    if (!isVouchFieldKey(key) || seen.has(key)) continue;
    seen.add(key);
    out.push(key);
  }
  return VOUCH_FIELD_KEYS.filter((k) => seen.has(k));
}

/** Latest first. Drops unknown keys and any stored values. */
export function parseVouchMeta(raw: string | undefined | null): VouchMetaEntry[] {
  const text = String(raw || "").trim();
  if (!text) return [];
  try {
    const parsed = JSON.parse(text) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [];
    const out: VouchMetaEntry[] = [];
    for (const row of rows) {
      if (!row || typeof row !== "object") continue;
      const at = Number((row as { at?: unknown }).at);
      if (!Number.isFinite(at) || at <= 0) continue;
      const fields = cleanFields((row as { fields?: unknown }).fields);
      out.push({ at, fields });
      if (out.length >= VOUCH_META_CAP) break;
    }
    return out;
  } catch {
    return [];
  }
}

export function stringifyVouchMeta(entries: VouchMetaEntry[]): string {
  const clean = parseVouchMeta(JSON.stringify(entries.slice(0, VOUCH_META_CAP)));
  return clean.length ? JSON.stringify(clean) : "";
}

export function prependVouchMeta(prev: string | undefined, entry: VouchMetaEntry): string {
  const next = [{ at: entry.at, fields: cleanFields(entry.fields) }, ...parseVouchMeta(prev)];
  return stringifyVouchMeta(next);
}

/** Keys that actually change on this patch. Never copies old or new values. */
export function changedVouchFields(
  row: Pick<MapCsvRow, "name" | "description" | "address" | "notes" | "logo" | "hours" | "pays" | "socials" | "lat" | "lon">,
  patch: Pick<ListingPatch, "fields" | "lat" | "lon">,
): VouchFieldKey[] {
  const f = patch.fields;
  const out: VouchFieldKey[] = [];
  if (f.name && f.name !== row.name) out.push("name");
  if (f.description !== undefined && f.description !== row.description) out.push("description");
  if (f.address !== undefined && f.address !== row.address) out.push("address");
  if (f.notes !== undefined && f.notes !== row.notes) out.push("notes");
  if (f.logo !== undefined && f.logo !== row.logo) out.push("logo");
  if (f.hours !== undefined && f.hours !== row.hours) out.push("hours");
  if (f.pays !== undefined && f.pays !== row.pays) out.push("pays");
  if (f.socials !== undefined && f.socials !== row.socials) out.push("socials");
  const moved =
    Number.isFinite(patch.lat) &&
    Number.isFinite(patch.lon) &&
    (patch.lat !== row.lat || patch.lon !== row.lon);
  if (moved) out.push("pin");
  return out;
}

export type VouchLang = "es" | "pt" | "en";

const LOCALES: Record<VouchLang, string> = { es: "es-UY", pt: "pt-BR", en: "en-US" };

function montevideoYear(ts: number) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: MARKET_ZONE, year: "numeric" }).format(new Date(ts));
}

/** Day + month in America/Montevideo. Adds the year when it is not the current year there. */
export function formatVouchDate(at: number, lang: VouchLang, now = Date.now()): string {
  if (!Number.isFinite(at) || at <= 0) return "";
  const locale = LOCALES[lang] || LOCALES.es;
  const sameYear = montevideoYear(at) === montevideoYear(now);
  return new Intl.DateTimeFormat(locale, {
    timeZone: MARKET_ZONE,
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  }).format(new Date(at));
}

export function joinVouchFieldPhrases(phrases: string[], lang: VouchLang): string {
  const list = phrases.map((p) => p.trim()).filter(Boolean);
  if (list.length <= 1) return list[0] || "";
  const and = lang === "en" ? "and" : lang === "pt" ? "e" : "y";
  if (list.length === 2) return `${list[0]} ${and} ${list[1]}`;
  if (lang === "en") return `${list.slice(0, -1).join(", ")}, and ${list[list.length - 1]}`;
  return `${list.slice(0, -1).join(", ")} ${and} ${list[list.length - 1]}`;
}
