import { kmBetween } from "./guide.ts";

/** Acentos que SQLite no pliega con lower(). El cliente usa foldLatin. */
const FOLD_FROM = ["á", "é", "í", "ó", "ú", "à", "è", "ì", "ò", "ù", "ä", "ë", "ï", "ö", "ü", "â", "ê", "î", "ô", "û", "ã", "õ", "ñ", "ç"] as const;
const FOLD_TO = ["a", "e", "i", "o", "u", "a", "e", "i", "o", "u", "a", "e", "i", "o", "u", "a", "e", "i", "o", "u", "a", "o", "n", "c"] as const;

export function foldLatin(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function matchesQuery(q: string, ...fields: string[]) {
  const n = foldLatin(q.trim());
  if (!n) return false;
  return fields.some((f) => f && foldLatin(f).includes(n));
}

/** Expresión SQL equivalente a foldLatin, para LIKE. */
export function sqlFold(col: string) {
  let expr = col;
  for (let i = 0; i < FOLD_FROM.length; i++) {
    const from = FOLD_FROM[i]!;
    const to = FOLD_TO[i]!;
    expr = `replace(${expr}, '${from}', '${to}')`;
    expr = `replace(${expr}, '${from.toUpperCase()}', '${to}')`;
  }
  return `lower(${expr})`;
}

export function likeNeedle(raw: string) {
  const folded = foldLatin(raw).replace(/[%_\\]/g, "");
  if (folded.length < 2) return "";
  return `%${folded}%`;
}

export type CommunitySearchFields = {
  id?: string;
  name: string;
  slug?: string;
  description?: string;
};

/** Guiones del slug cuentan como espacio: «la-crypta» y «la crypta» son lo mismo. */
function searchFold(s: string) {
  return foldLatin(s).replace(/[-_/]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * 0 = no coincide. El nombre exacto gana al que solo empieza igual,
 * y ese gana al que lo menciona en el texto.
 */
export function communityMatchScore(q: string, row: CommunitySearchFields) {
  const n = searchFold(q);
  if (!n) return 0;
  const name = searchFold(row.name || "");
  const slug = searchFold(row.slug || "");
  const desc = searchFold(row.description || "");
  if (name && name === n) return 400;
  if (name && name.startsWith(n)) return 300 - Math.min(80, name.length - n.length);
  if (name && name.includes(n)) return 200 - Math.min(40, name.indexOf(n));
  if (slug && (slug === n || slug.startsWith(n))) return 160 - Math.min(30, Math.max(0, slug.length - n.length));
  if (slug && slug.includes(n)) return 120;
  if (desc && desc.includes(n)) return 40;
  return 0;
}

export function rankCommunityMatches<T extends CommunitySearchFields>(rows: T[], q: string, limit = 6): T[] {
  if (!searchFold(q)) return [];
  return rows
    .map((row, i) => ({ row, i, score: communityMatchScore(q, row) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.row.name.localeCompare(b.row.name, "es") || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.row);
}

/** Une fichas del mismo id (catálogo, CSV, overlay) y se queda con el mejor nombre. */
export function mergeCommunityHits<T extends CommunitySearchFields & { id: string; lat?: number; lon?: number }>(groups: T[][], q: string, limit = 5): T[] {
  const byId = new Map<string, T>();
  for (const rows of groups) {
    for (const row of rows) {
      if (!row?.id || communityMatchScore(q, row) <= 0) continue;
      const prev = byId.get(row.id);
      if (!prev) {
        byId.set(row.id, row);
        continue;
      }
      byId.set(row.id, {
        ...prev,
        ...row,
        name: row.name || prev.name,
        slug: row.slug || prev.slug,
        description: row.description || prev.description,
        lat: Number.isFinite(row.lat) ? row.lat : prev.lat,
        lon: Number.isFinite(row.lon) ? row.lon : prev.lon,
      });
    }
  }
  return rankCommunityMatches([...byId.values()], q, limit);
}

export type CityPin = { label: string; hint?: string; lat: number; lon: number };

/** Misma ciudad (semilla + Nominatim, o ciudad y estado) dentro de este radio. */
export const CITY_DEDUPE_KM = 160;

/** Prefijos de área urbana que Nominatim pone delante del nombre de la ciudad. */
const CITY_METRO_PREFIX =
  /^(?:(?:gran|greater)\s+)?(?:area|zona|region|regiao)\s+metropolitana\s+(?:de|del|do|da)\s+|^(?:greater\s+)?metropolitan\s+area\s+of\s+|^greater\s+/;

/** Sufijos administrativos que no distinguen otra ciudad. «City» en Kansas City se queda. */
const CITY_ADMIN_SUFFIX = /\s+(?:capital(?:\s+city)?|ciudad capital|cidade capital)$/;

const CITY_COUNTRY_ALIAS: Record<string, string> = {
  brazil: "brasil",
  "united states of america": "united states",
  usa: "united states",
  "estados unidos": "united states",
  "estados unidos da america": "united states",
  spain: "espana",
};

export function cityNameOf(label: string) {
  return foldLatin((label.split(",")[0] || label).trim());
}

/**
 * Nombre comparable: pliega acentos, saca el área metropolitana y «Capital»,
 * y trata «Rio do Brasil» como Río de Janeiro.
 */
export function cityCoreName(label: string) {
  let name = cityNameOf(label).replace(/\s+/g, " ").trim();
  if (!name) return "";
  name = name.replace(CITY_METRO_PREFIX, "").trim();
  name = name.replace(CITY_ADMIN_SUFFIX, "").trim();
  if (name === "rio do brasil") return "rio de janeiro";
  return name;
}

/** «Rio do Brasil» busca la ciudad de Río de Janeiro, no un comercio homónimo. */
export function canonicalCityQuery(q: string) {
  const trimmed = q.trim();
  const folded = foldLatin(trimmed).replace(/\s+/g, " ");
  if (folded === "rio do brasil" || folded === "rio, do brasil") return "Rio de Janeiro";
  return trimmed;
}

export function cityCountryOf(hint: string) {
  const parts = hint.split(",").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return "";
  let last = parts[parts.length - 1] || "";
  if (/^\d/.test(last) && parts.length > 1) last = parts[parts.length - 2] || last;
  const folded = foldLatin(last);
  return CITY_COUNTRY_ALIAS[folded] || folded;
}

function cityLabelRank(label: string) {
  const raw = cityNameOf(label);
  const core = cityCoreName(label);
  if (raw === "rio do brasil") return 0;
  if (CITY_METRO_PREFIX.test(raw) || CITY_ADMIN_SUFFIX.test(raw)) return 1;
  if (raw === core) return 3;
  return 2;
}

function preferCityRow<T extends CityPin>(a: T, b: T) {
  return cityLabelRank(b.label) > cityLabelRank(a.label) ? b : a;
}

function displayCityLabel(label: string) {
  const first = (label.split(",")[0] || label).trim();
  if (foldLatin(first).replace(/\s+/g, " ") === "rio do brasil") return "Rio de Janeiro";
  const stripped = first
    .replace(/^(?:(?:gran|greater)\s+)?(?:área|area|zona|región|regiao|região)\s+metropolitana\s+(?:de|del|do|da)\s+/i, "")
    .replace(/^(?:greater\s+)?metropolitan\s+area\s+of\s+/i, "")
    .replace(/\s+capital$/i, "")
    .trim();
  return stripped || first;
}

function displayCityRow<T extends CityPin>(row: T): T {
  if (cityNameOf(row.label) === "rio do brasil") {
    const country = cityCountryOf(row.hint || "");
    if (country && country !== "brasil") return row;
    return { ...row, label: "Rio de Janeiro" };
  }
  const next = displayCityLabel(row.label);
  return next === row.label ? row : { ...row, label: next };
}

/** Una entrada por nombre comparable + país, si las coordenadas están cerca. */
export function dedupeCities<T extends CityPin>(rows: T[], nearKm = CITY_DEDUPE_KM): T[] {
  const kept: T[] = [];
  for (const row of rows) {
    const name = cityCoreName(row.label);
    if (!name) continue;
    const country = cityCountryOf(row.hint || "");
    const idx = kept.findIndex((prev) => {
      if (cityCoreName(prev.label) !== name) return false;
      const prevCountry = cityCountryOf(prev.hint || "");
      if (country && prevCountry && country !== prevCountry) return false;
      return kmBetween(prev, row) <= nearKm;
    });
    if (idx < 0) {
      kept.push(row);
      continue;
    }
    kept[idx] = preferCityRow(kept[idx]!, row);
  }
  return kept.map(displayCityRow);
}
