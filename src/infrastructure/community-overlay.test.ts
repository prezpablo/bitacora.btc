import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { applyCommunityProfiles, parseMapCsv, rowToCommunity } from "../domain/map-csv.ts";

const DESC =
  "Comunidad bitcoiner de República Dominicana 🇩🇴 Educamos, hacemos meetups y ayudamos a comercios a aceptar bitcoin y a aparecer en BTC Map, con foco en la Zona Colonial de Santo Domingo y el turismo. Hotel, tiendas y bares ya cobran en sats. Web: bitcoindominicana.com · X @btcdominicana · IG @bitcoindominicana · Telegram t.me/bitcoindominicana";

const LINKS = [
  "https://bitcoindominicana.com/",
  "https://x.com/btcdominicana",
  "https://instagram.com/bitcoindominicana/",
  "https://t.me/bitcoindominicana",
];

function overlayRows() {
  const text = readFileSync(
    new URL("../../public/overlay/communities.csv", import.meta.url),
    "utf8",
  );
  return parseMapCsv(text);
}

test("the community overlay replaces the broken BTC Map link and leaves other cards alone", () => {
  const profiles = overlayRows();
  assert.equal(profiles.length, 1);
  assert.equal(profiles[0]!.id, "btcmap:bitcoin-dominicana");
  assert.equal(profiles[0]!.description, DESC);
  assert.equal(profiles[0]!.logo, "/logos/fed/btcmap-bitcoin-dominicana.jpg");
  assert.equal(profiles[0]!.lat, 19.12518);
  assert.equal(profiles[0]!.lon, -71.07868);
  assert.doesNotMatch(profiles[0]!.socials, /info@/);

  const card = rowToCommunity(profiles[0]!);
  assert.equal(card.slug, "bitcoin-dominicana");
  assert.deepEqual(
    card.links.map((l) => l.url),
    LINKS,
  );

  const dominicana = {
    id: "btcmap:bitcoin-dominicana",
    slug: "bitcoin-dominicana",
    name: "Bitcoin Dominicana",
    lat: 19,
    lon: -70,
    logo: "https://static.btcmap.org/images/communities/bitcoin-dominicana.png",
    description: "BTC Map · north-america",
    links: [
      { key: "web", label: "web", url: "https://info@bitcoindominicana.com/" },
      { key: "instagram", label: "instagram", url: "https://www.instagram.com/bitcoindominicana/" },
      { key: "web", label: "web", url: "https://bitcoindominicana.com/" },
    ],
    score: 4.5,
    voteCount: 9,
  };
  const cordoba = {
    id: "btcmap:bitcoin-cordoba",
    slug: "bitcoin-cordoba",
    name: "Bitcoin Córdoba",
    lat: 37.85798,
    lon: -4.71226,
    logo: "https://static.btcmap.org/images/communities/bitcoin-cordoba.jpg",
    description: "BTC Map · europe",
    links: [{ key: "telegram", label: "telegram", url: "https://t.me/CordobaBTC" }],
    voteCount: 3,
  };
  const next = applyCommunityProfiles([dominicana, cordoba], profiles);
  assert.equal(next.length, 2);
  assert.equal(next[0]!.description, DESC);
  assert.equal(next[0]!.logo, "/logos/fed/btcmap-bitcoin-dominicana.jpg");
  assert.equal(next[0]!.lat, 19.12518);
  assert.equal(next[0]!.lon, -71.07868);
  assert.equal(next[0]!.voteCount, 9);
  assert.equal(next[0]!.score, 4.5);
  assert.equal(next[0]!.slug, "bitcoin-dominicana");
  assert.deepEqual(
    next[0]!.links.map((l) => l.url),
    LINKS,
  );
  assert.equal(
    next[0]!.links.some((l) => l.url.includes("info@")),
    false,
  );
  assert.deepEqual(next[1], cordoba);

  const kept = applyCommunityProfiles([dominicana], [{ ...profiles[0]!, socials: "" }]);
  assert.equal(kept[0]!.links.length, 3);
  assert.equal(kept[0]!.links[0]!.url, "https://info@bitcoindominicana.com/");
});

test("startup upserts Bitcoin Dominicana without wiping votes or other rows", async () => {
  process.env.BITACORA_SQLITE = join(mkdtempSync(join(tmpdir(), "bit-dom-")), "t.sqlite");
  const { openSqlite } = await import("./sqlite.ts");
  const db = openSqlite();
  const ins = db.prepare(
    `INSERT INTO map_rows(id, tipo, name, lat, lon, address, description, notes, score, votes, logo, socials, hours, pays, created, token, verified_at)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  );
  ins.run(
    "btcmap:bitcoin-dominicana",
    "community",
    "Bitcoin Dominicana",
    19,
    -70,
    "Zona Colonial",
    "BTC Map · north-america",
    "no borrar",
    4.5,
    7,
    "https://static.btcmap.org/images/communities/bitcoin-dominicana.png",
    "web:https://info@bitcoindominicana.com/ | instagram:https://www.instagram.com/bitcoindominicana/",
    "lun09001800",
    "lightning",
    1738690179810,
    "SECRET",
    123,
  );
  ins.run(
    "c:otra-comunidad",
    "community",
    "Otra",
    -34.9,
    -56.2,
    "Montevideo",
    "sigue",
    "nota",
    3,
    2,
    "",
    "web:https://example.com/",
    "",
    "",
    10,
    "OTRA",
    4,
  );
  ins.run(
    "local:19.10000,-70.50000",
    "shop",
    "Colmado",
    19.1,
    -70.5,
    "Calle",
    "sigue el colmado",
    "",
    5,
    8,
    "",
    "",
    "",
    "",
    11,
    "",
    1,
  );
  ins.run(
    "circ:puntabitcoin",
    "circular",
    "Puntabitcoin",
    -34.94,
    -54.93,
    "Punta del Este",
    "viejo",
    "steward",
    2.5,
    11,
    "",
    "instagram:https://www.instagram.com/puntabitcoin/",
    "",
    "",
    12,
    "",
    0,
  );
  ins.run(
    "circ:ciudad-vieja",
    "circular",
    "Muestra",
    1,
    1,
    "",
    "no debe volver",
    "",
    0,
    6,
    "",
    "",
    "",
    "",
    13,
    "",
    0,
  );

  const { loadMapCsvText } = await import("./map-csv-io.ts");
  const text = await loadMapCsvText();
  assert.match(text, /Bitcoin Dominicana/);
  assert.doesNotMatch(text, /info@bitcoindominicana/);

  const dom = db.prepare("SELECT * FROM map_rows WHERE id = ?").get("btcmap:bitcoin-dominicana");
  assert.ok(dom);
  assert.equal(dom.description, DESC);
  assert.equal(dom.name, "Bitcoin Dominicana");
  assert.equal(dom.lat, 19.12518);
  assert.equal(dom.lon, -71.07868);
  assert.equal(dom.votes, 7);
  assert.equal(dom.score, 4.5);
  assert.equal(dom.notes, "no borrar");
  assert.equal(dom.address, "Zona Colonial");
  assert.equal(dom.hours, "lun09001800");
  assert.equal(dom.pays, "lightning");
  assert.equal(dom.token, "SECRET");
  assert.equal(dom.verified_at, 123);
  assert.equal(dom.logo, "/logos/fed/btcmap-bitcoin-dominicana.jpg");
  assert.equal(dom.tipo, "community");
  assert.doesNotMatch(String(dom.socials), /info@/);
  for (const url of LINKS)
    assert.match(String(dom.socials), new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

  const otra = db.prepare("SELECT * FROM map_rows WHERE id = ?").get("c:otra-comunidad");
  assert.ok(otra);
  assert.equal(otra.description, "sigue");
  assert.equal(otra.votes, 2);
  assert.equal(otra.score, 3);
  assert.equal(otra.notes, "nota");
  assert.equal(otra.token, "OTRA");
  assert.equal(otra.verified_at, 4);
  assert.equal(otra.address, "Montevideo");

  const shop = db.prepare("SELECT * FROM map_rows WHERE id = ?").get("local:19.10000,-70.50000");
  assert.ok(shop);
  assert.equal(shop.votes, 8);
  assert.equal(shop.score, 5);
  assert.equal(shop.description, "sigue el colmado");
  assert.equal(shop.tipo, "shop");

  const punta = db.prepare("SELECT * FROM map_rows WHERE id = ?").get("circ:puntabitcoin");
  assert.ok(punta);
  assert.equal(punta.votes, 11);
  assert.equal(punta.score, 2.5);
  assert.equal(
    db.prepare("SELECT id FROM map_rows WHERE id = ?").get("circ:ciudad-vieja"),
    undefined,
  );

  const founding = db.prepare("SELECT votes, id FROM map_rows WHERE id = ?").get("c:cc-btc");
  assert.ok(founding);
  const n = db.prepare("SELECT COUNT(*) AS n FROM map_rows").get();
  assert.ok(Number(n?.n) > 4);
});
