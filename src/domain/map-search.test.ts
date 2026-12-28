import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { parseMapCsv } from "./map-csv.ts";
import {
  canonicalCityQuery,
  cityCoreName,
  dedupeCities,
  foldLatin,
  likeNeedle,
  matchesQuery,
  mergeCommunityHits,
  rankCommunityMatches,
  sqlFold,
} from "./map-search.ts";

test("la búsqueda pliega acentos y pega en nombre, ciudad o rubro", () => {
  assert.equal(matchesQuery("satoshi", "Satoshilemu", "Pichilemu, Chile"), true);
  assert.equal(matchesQuery("pichilemu", "Satoshilemu", "Pichilemu, Chile"), true);
  assert.equal(matchesQuery("bogota", "Bogotá"), true);
  assert.equal(matchesQuery("minisuper", "2", "minisuper"), true);
  assert.equal(matchesQuery("colonia", "Consciencia Bitcoin", "consciencia-bitcoin", "Colonia del Sacramento"), true);
  assert.equal(matchesQuery("", "Satoshilemu"), false);
  assert.equal(matchesQuery("zzz", "Satoshilemu", "Pichilemu"), false);
});

test("el LIKE del catálogo encuentra comercio y comunidad sin el acento", () => {
  const req = createRequire(import.meta.url);
  const { DatabaseSync } = req("node:sqlite") as { DatabaseSync: new (p: string) => { exec: (s: string) => void; prepare: (s: string) => { run: (...a: string[]) => unknown; all: (...a: string[]) => { name: string }[] } } };
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE catalog (tipo TEXT, name TEXT, category TEXT, description TEXT)");
  const ins = db.prepare("INSERT INTO catalog VALUES (?,?,?,?)");
  ins.run("shop", "Café Bitcoin", "cafetería", "");
  ins.run("community", "Consciencia Bitcoin", "consciencia-bitcoin", "Colonia del Sacramento");
  ins.run("shop", "Bouriks", "hamburguesería", "Calle 57, La Plata");
  const name = sqlFold("name");
  const cat = sqlFold("category");
  const desc = sqlFold("description");
  const sql = `SELECT name FROM catalog WHERE tipo = ? AND (${name} LIKE ? OR ${cat} LIKE ? OR ${desc} LIKE ?)`;
  const cafe = likeNeedle("cafe");
  assert.equal(db.prepare(sql).all("shop", cafe, cafe, cafe).length, 1);
  const plata = likeNeedle("la plata");
  assert.equal(db.prepare(sql).all("shop", plata, plata, plata)[0]?.name, "Bouriks");
  const col = likeNeedle("colonia");
  assert.equal(db.prepare(sql).all("community", col, col, col)[0]?.name, "Consciencia Bitcoin");
  assert.equal(likeNeedle("a"), "");
  assert.equal(foldLatin("São Paulo"), "sao paulo");
});

test("el nombre de la comunidad ignora mayúsculas y acentos y prioriza el nombre", () => {
  const overlay = parseMapCsv(readFileSync(new URL("../../public/overlay/communities.csv", import.meta.url), "utf8"))
    .filter((r) => r.tipo === "community")
    .map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.id.replace(/^btcmap:/, ""),
      description: r.description,
    }));
  const btc = JSON.parse(readFileSync(new URL("../../public/data/btcmap-comms.json", import.meta.url), "utf8")) as {
    id: string;
    name: string;
    slug: string;
    description?: string;
  }[];
  const csv = [{ id: "c:cc-btc", name: "Consciencia Bitcoin", slug: "cc-btc", description: "educación en Colonia" }];
  const byId = new Map<string, (typeof csv)[number]>();
  for (const c of btc) byId.set(c.id, { id: c.id, name: c.name, slug: c.slug, description: c.description || "" });
  for (const c of overlay) byId.set(c.id, { ...byId.get(c.id), ...c, name: c.name || byId.get(c.id)?.name || "" });
  for (const c of csv) byId.set(c.id, c);
  const all = [...byId.values()];

  assert.equal(rankCommunityMatches(all, "Bitcoin Dominicana", 5)[0]?.name, "Bitcoin Dominicana");
  assert.equal(rankCommunityMatches(all, "DOMINICANA", 5)[0]?.name, "Bitcoin Dominicana");
  assert.equal(rankCommunityMatches(all, "la crypta", 5)[0]?.name, "La Crypta");
  assert.equal(rankCommunityMatches(all, "LA CRYPTA", 5)[0]?.name, "La Crypta");
  assert.equal(rankCommunityMatches(all, "cordoba", 5)[0]?.name, "Bitcoin Córdoba");
  assert.equal(rankCommunityMatches(all, "CÓRDOBA", 5)[0]?.name, "Bitcoin Córdoba");
  assert.equal(rankCommunityMatches(all, "consciencia", 5)[0]?.name, "Consciencia Bitcoin");
  assert.equal(rankCommunityMatches(all, "Cónsciencia", 5)[0]?.name, "Consciencia Bitcoin");
  assert.equal(rankCommunityMatches(all, "bitcoin d", 5).some((c) => c.name === "Bitcoin Dominicana"), true);

  const named = rankCommunityMatches(
    [
      { id: "m", name: "Mención", slug: "mencion", description: "Encuentro en La Crypta el viernes" },
      { id: "btcmap:la-crypta", name: "La Crypta", slug: "la-crypta", description: "BTC Map" },
    ],
    "la crypta",
    5,
  );
  assert.equal(named[0]?.name, "La Crypta");
  assert.equal(named[1]?.name, "Mención");

  const renamed = mergeCommunityHits(
    [
      [{ id: "btcmap:bitcoin-dominicana", name: "Bitcoin DR", slug: "bitcoin-dr", description: "BTC Map", lat: 19, lon: -70 }],
      [{ id: "btcmap:bitcoin-dominicana", name: "Bitcoin Dominicana", slug: "bitcoin-dominicana", description: "overlay", lat: 19.125, lon: -71.079 }],
    ],
    "dominicana",
    5,
  );
  assert.equal(renamed[0]?.name, "Bitcoin Dominicana");
  assert.equal(renamed[0]?.lat, 19.125);
});

test("las ciudades repetidas se quedan en una por nombre, país y cercanía", () => {
  const montevideo = dedupeCities([
    { label: "Montevideo", hint: "Uruguay", lat: -34.9011, lon: -56.1645 },
    { label: "Montevideo", hint: "Montevideo, Uruguay", lat: -34.9059, lon: -56.1913 },
    { label: "Montevideo", hint: "Montevideo, Uruguay", lat: -34.8653, lon: -56.182 },
    { label: "Montividiu", hint: "Montividiu, Goiás, Brasil", lat: -17.2425, lon: -51.2114 },
  ]);
  assert.deepEqual(
    montevideo.map((c) => c.label),
    ["Montevideo", "Montividiu"],
  );

  const rio = dedupeCities([
    { label: "Rio de Janeiro", hint: "Rio de Janeiro, Região Sudeste, Brasil", lat: -22.9382, lon: -43.4638 },
    { label: "Rio de Janeiro", hint: "Rio de Janeiro, Região Sudeste, Brasil", lat: -22.911, lon: -43.2094 },
    { label: "Rio de Janeiro", hint: "Rio de Janeiro, Região Sudeste, Brasil", lat: -22.2753, lon: -42.4194 },
  ]);
  assert.equal(rio.length, 1);

  const homonyms = dedupeCities([
    { label: "Rio", hint: "Rio, Livorno, Toscana, Italia", lat: 42.8325, lon: 10.4118 },
    { label: "Rio", hint: "Rio, Knox County, Illinois, United States", lat: 41.1092, lon: -90.3999 },
    { label: "Springfield", hint: "Springfield, Illinois, United States", lat: 39.7817, lon: -89.6501 },
    { label: "Springfield", hint: "Springfield, Massachusetts, United States", lat: 42.1015, lon: -72.5898 },
  ]);
  assert.equal(homonyms.length, 4);
});

test("Santa Fe y Santa Fe Capital, mismo país y cerca, quedan en una fila", () => {
  assert.equal(cityCoreName("Santa Fe Capital"), "santa fe");
  const rows = dedupeCities([
    { label: "Santa Fe", hint: "Santa Fe, Argentina", lat: -30.3155, lon: -61.1645 },
    { label: "Santa Fe", hint: "Santa Fe, Santa Fe County, New Mexico, United States", lat: 35.6876, lon: -105.9385 },
    { label: "Santa Fe Capital", hint: "Santa Fe Capital, Departamento La Capital, Santa Fe, S3000, Argentina", lat: -31.6475, lon: -60.6429 },
    { label: "Santa Fe", hint: "Santa Fe, Santa Fe Capital, Departamento La Capital, Santa Fe, S3000, Argentina", lat: -31.6187, lon: -60.702 },
    { label: "Santa Fe", hint: "Santa Fe, Comarca de la Vega de Granada, Granada, Andalucía, 18320, España", lat: 37.1895, lon: -3.7184 },
  ]);
  assert.deepEqual(
    rows.map((c) => `${c.label}|${c.hint}`),
    [
      "Santa Fe|Santa Fe, Argentina",
      "Santa Fe|Santa Fe, Santa Fe County, New Mexico, United States",
      "Santa Fe|Santa Fe, Comarca de la Vega de Granada, Granada, Andalucía, 18320, España",
    ],
  );

  const capitalOnly = dedupeCities([
    { label: "Santa Fe Capital", hint: "Santa Fe Capital, Departamento La Capital, Santa Fe, Argentina", lat: -31.6475, lon: -60.6429 },
  ]);
  assert.equal(capitalOnly[0]?.label, "Santa Fe");
});

test("San José y el área metropolitana, mismo país y cerca, quedan en una fila", () => {
  assert.equal(cityCoreName("Área Metropolitana de San José"), "san jose");
  assert.equal(cityCoreName("Área Metropolitana de San José"), cityCoreName("San José"));
  const rows = dedupeCities([
    { label: "Área Metropolitana de San José", hint: "Área Metropolitana de San José, San José, Costa Rica", lat: 9.9328, lon: -84.0796 },
    { label: "San Jose", hint: "San Jose, Santa Clara County, California, United States", lat: 37.3362, lon: -121.8906 },
    { label: "San José", hint: "San José, Costa Rica", lat: 9.6314, lon: -84.0671 },
    { label: "San José", hint: "San José, Uruguay", lat: -34.455, lon: -56.6169 },
    { label: "San José", hint: "San José, Área Metropolitana de San José, San José, Costa Rica", lat: 9.9358, lon: -84.092 },
  ]);
  assert.equal(rows.length, 3);
  assert.equal(rows.filter((c) => /costa rica/i.test(c.hint || "")).length, 1);
  assert.equal(rows.find((c) => /costa rica/i.test(c.hint || ""))?.label, "San José");
  assert.equal(rows.some((c) => /united states/i.test(c.hint || "")), true);
  assert.equal(rows.some((c) => /uruguay/i.test(c.hint || "")), true);

  const metroOnly = dedupeCities([
    { label: "Área Metropolitana de San José", hint: "Área Metropolitana de San José, San José, Costa Rica", lat: 9.9328, lon: -84.0796 },
  ]);
  assert.equal(metroOnly[0]?.label, "San José");
});

test("Rio do Brasil se unifica con Rio de Janeiro en Brasil", () => {
  assert.equal(canonicalCityQuery("Rio do Brasil"), "Rio de Janeiro");
  assert.equal(canonicalCityQuery("rio do brasil"), "Rio de Janeiro");
  assert.equal(cityCoreName("Rio do Brasil"), "rio de janeiro");
  assert.equal(cityCoreName("Río de Janeiro"), "rio de janeiro");
  const rows = dedupeCities([
    { label: "Rio do Brasil", hint: "Rio do Brasil, Rio de Janeiro, Região Sudeste, Brasil", lat: -22.91, lon: -43.2 },
    { label: "Rio de Janeiro", hint: "Rio de Janeiro, Região Sudeste, Brasil", lat: -22.9382, lon: -43.4638 },
    { label: "Río de Janeiro", hint: "Río de Janeiro, Região Sudeste, Brazil", lat: -22.911, lon: -43.2094 },
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.label, "Rio de Janeiro");
});

test("un Rio do Brasil solo en Brasil se muestra como Rio de Janeiro", () => {
  const rows = dedupeCities([{ label: "Rio do Brasil", hint: "Rio do Brasil, Brasil", lat: -22.9068, lon: -43.1729 }]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0]?.label, "Rio de Janeiro");
});

test("homónimos lejanos o de otro país no se fusionan", () => {
  const santaFe = dedupeCities([
    { label: "Santa Fe", hint: "Santa Fe, Argentina", lat: -31.6187, lon: -60.702 },
    { label: "Santa Fe Capital", hint: "Santa Fe Capital, Departamento La Capital, Santa Fe, Argentina", lat: -31.6475, lon: -60.6429 },
    { label: "Santa Fe", hint: "Santa Fe, Santa Fe County, New Mexico, United States", lat: 35.6876, lon: -105.9385 },
    { label: "Santa Fe", hint: "Santa Fe, Galveston County, Texas, United States", lat: 29.378, lon: -95.1058 },
    { label: "Santa Fe", hint: "Santa Fe, Granada, Andalucía, España", lat: 37.1895, lon: -3.7184 },
  ]);
  assert.equal(santaFe.length, 4);

  const sanJose = dedupeCities([
    { label: "San José", hint: "San José, Costa Rica", lat: 9.9328, lon: -84.0796 },
    { label: "Área Metropolitana de San José", hint: "Área Metropolitana de San José, San José, Costa Rica", lat: 9.9358, lon: -84.092 },
    { label: "San José", hint: "San José, Uruguay", lat: -34.455, lon: -56.6169 },
    { label: "San José de Mayo", hint: "San José de Mayo, San José, Uruguay", lat: -34.35, lon: -56.71 },
    { label: "San Jose", hint: "San Jose, Santa Clara County, California, United States", lat: 37.3362, lon: -121.8906 },
    { label: "San José del Guaviare", hint: "San José del Guaviare, Guaviare, Colombia", lat: 2.57, lon: -72.64 },
  ]);
  assert.equal(sanJose.length, 5);
  assert.equal(sanJose.filter((c) => cityCoreName(c.label) === "san jose" && /costa rica/i.test(c.hint || "")).length, 1);

  const rio = dedupeCities([
    { label: "Rio de Janeiro", hint: "Rio de Janeiro, Região Sudeste, Brasil", lat: -22.911, lon: -43.2094 },
    { label: "Rio do Brasil", hint: "Rio do Brasil, Calle Chiltiupán, Santa Tecla, La Libertad, El Salvador", lat: 13.6785, lon: -89.2765 },
    { label: "Rio", hint: "Rio, Livorno, Toscana, Italia", lat: 42.8325, lon: 10.4118 },
  ]);
  assert.equal(rio.length, 3);
  assert.equal(rio.find((c) => /salvador/i.test(c.hint || ""))?.label, "Rio do Brasil");
});
