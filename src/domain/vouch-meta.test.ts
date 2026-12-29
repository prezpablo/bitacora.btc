import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  changedVouchFields,
  formatVouchDate,
  joinVouchFieldPhrases,
  parseVouchMeta,
  prependVouchMeta,
  stringifyVouchMeta,
  type VouchFieldKey,
  type VouchLang,
} from "./vouch-meta.ts";

const I18N = readFileSync(new URL("../lib/i18n.ts", import.meta.url), "utf8");
const BLOCKS: Record<VouchLang, string> = {
  es: I18N.slice(I18N.indexOf("const es = {"), I18N.indexOf("const en:")),
  en: I18N.slice(I18N.indexOf("const en:"), I18N.indexOf("const pt:")),
  pt: I18N.slice(I18N.indexOf("const pt:"), I18N.indexOf("export const COPY")),
};

const FIELD_COPY: Record<VouchFieldKey, string> = {
  name: "vouchFieldName",
  description: "vouchFieldDescription",
  address: "vouchFieldAddress",
  notes: "vouchFieldNotes",
  logo: "vouchFieldLogo",
  hours: "vouchFieldHours",
  pays: "vouchFieldPays",
  socials: "vouchFieldSocials",
  pin: "vouchFieldPin",
};

function copy(lang: VouchLang, key: string) {
  const hit = BLOCKS[lang].match(new RegExp(`${key}: "([^"]*)"`));
  assert.ok(hit, `${lang} ${key}`);
  return hit[1]!;
}

function fill(template: string, vars: Record<string, string>) {
  let s = template;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

function sentence(lang: VouchLang, name: string, fields: VouchFieldKey[], at: number, now: number) {
  const phrases = fields.map((key) => copy(lang, FIELD_COPY[key]));
  const joined = joinVouchFieldPhrases(phrases, lang);
  const date = formatVouchDate(at, lang, now);
  if (!joined || !date) return copy(lang, "patchVouchLegacy");
  return fill(copy(lang, "patchVouchConfirmed"), { name, fields: joined, date });
}

test("changed vouch fields keep keys only", () => {
  const keys = changedVouchFields(
    {
      name: "Café",
      description: "Pagos",
      address: "Calle 1",
      notes: "",
      logo: "",
      hours: "",
      pays: "onchain",
      socials: "",
      lat: -34.9,
      lon: -56.16,
    },
    {
      fields: { hours: "lun09001800", socials: "web:https://example.com", name: "Café" },
      lat: -34.9,
      lon: -56.16,
    },
  );
  assert.deepEqual(keys, ["hours", "socials"]);
});

test("vouch meta parse drops values and unknown keys", () => {
  const parsed = parseVouchMeta(
    JSON.stringify([
      { at: 10, fields: ["hours", "phone", "hours"], old: "9-18", neu: "10-19" },
      { at: 0, fields: ["name"] },
    ]),
  );
  assert.deepEqual(parsed, [{ at: 10, fields: ["hours"] }]);
  assert.equal(stringifyVouchMeta(parsed).includes("9-18"), false);
});

test("vouch history stays latest first and short", () => {
  let raw = "";
  for (let i = 1; i <= 7; i++) raw = prependVouchMeta(raw, { at: i, fields: ["hours"] });
  const parsed = parseVouchMeta(raw);
  assert.equal(parsed.length, 5);
  assert.equal(parsed[0]?.at, 7);
  assert.equal(parsed[4]?.at, 3);
});

test("Montevideo date uses the local day and adds the year when needed", () => {
  const now = Date.parse("2026-12-29T15:00:00.000Z");
  // 02:30 UTC on 13 May is still 12 May in America/Montevideo (UTC−3).
  const late = Date.parse("2026-05-13T02:30:00.000Z");
  assert.equal(formatVouchDate(late, "es", now), "12 de mayo");
  assert.equal(formatVouchDate(late, "pt", now), "12 de maio");
  assert.equal(formatVouchDate(late, "en", now), "May 12");
  const prior = Date.parse("2025-05-12T15:00:00.000Z");
  assert.equal(formatVouchDate(prior, "es", now), "12 de mayo de 2025");
  assert.equal(formatVouchDate(prior, "pt", now), "12 de maio de 2025");
  assert.equal(formatVouchDate(prior, "en", now), "May 12, 2025");
});

test("confirmation sentences match es, pt and en for one field and several", () => {
  const now = Date.parse("2026-12-29T15:00:00.000Z");
  const at = Date.parse("2026-05-12T15:00:00.000Z");
  const name = "Bitcoin Dominicana";
  assert.equal(sentence("es", name, ["hours"], at, now), "Bitcoin Dominicana confirmó el nuevo horario el 12 de mayo.");
  assert.equal(sentence("pt", name, ["hours"], at, now), "Bitcoin Dominicana confirmou o novo horário em 12 de maio.");
  assert.equal(sentence("en", name, ["hours"], at, now), "Bitcoin Dominicana confirmed the new opening hours on May 12.");
  assert.equal(
    sentence("es", name, ["hours", "socials"], at, now),
    "Bitcoin Dominicana confirmó el nuevo horario y las redes el 12 de mayo.",
  );
  assert.equal(
    sentence("pt", name, ["hours", "socials"], at, now),
    "Bitcoin Dominicana confirmou o novo horário e as redes em 12 de maio.",
  );
  assert.equal(
    sentence("en", name, ["hours", "socials"], at, now),
    "Bitcoin Dominicana confirmed the new opening hours and the socials on May 12.",
  );
});

test("legacy vouches without metadata keep the fallback and invent no date", () => {
  assert.equal(copy("es", "patchVouchLegacy"), "La comunidad avaló esta ficha.");
  assert.equal(copy("pt", "patchVouchLegacy"), "A comunidade avalizou esta ficha.");
  assert.equal(copy("en", "patchVouchLegacy"), "The community vouched for this listing.");
  assert.equal(parseVouchMeta("").length, 0);
  assert.equal(parseVouchMeta(undefined).length, 0);
  assert.doesNotMatch(copy("es", "patchVouchLegacy"), /\d/);
  assert.doesNotMatch(copy("pt", "patchVouchLegacy"), /\d/);
  assert.doesNotMatch(copy("en", "patchVouchLegacy"), /\d/);
});
