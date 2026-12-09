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

export type CityPin = { label: string; hint?: string; lat: number; lon: number };

/** Misma ciudad (semilla + Nominatim, o ciudad y estado) dentro de este radio. */
export const CITY_DEDUPE_KM = 160;

export function cityNameOf(label: string) {
  return foldLatin((label.split(",")[0] || label).trim());
}

export function cityCountryOf(hint: string) {
  const parts = hint.split(",").map((s) => s.trim()).filter(Boolean);
  if (!parts.length) return "";
  let last = parts[parts.length - 1] || "";
  if (/^\d/.test(last) && parts.length > 1) last = parts[parts.length - 2] || last;
  return foldLatin(last);
}

/** Una entrada por nombre normalizado + país, si las coordenadas están cerca. */
export function dedupeCities<T extends CityPin>(rows: T[], nearKm = CITY_DEDUPE_KM): T[] {
  const kept: T[] = [];
  for (const row of rows) {
    const name = cityNameOf(row.label);
    if (!name) continue;
    const country = cityCountryOf(row.hint || "");
    const dup = kept.some((prev) => {
      if (cityNameOf(prev.label) !== name) return false;
      const prevCountry = cityCountryOf(prev.hint || "");
      if (country && prevCountry && country !== prevCountry) return false;
      return kmBetween(prev, row) <= nearKm;
    });
    if (!dup) kept.push(row);
  }
  return kept;
}
