import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("a vouched edit persists field keys and UTC time on the listing row", async () => {
  process.env.BITACORA_SQLITE = join(mkdtempSync(join(tmpdir(), "vouch-meta-")), "t.sqlite");
  process.env.BITACORA_CATALOG_SYNC = "0";
  const { applyListingPatch } = await import("../application/map-listings.ts");
  const { proposePatch } = await import("../domain/listing-patch.ts");
  const { parseMapCsv, stringifyMapCsv } = await import("../domain/map-csv.ts");
  const { loadMapCsvText } = await import("./map-csv-io.ts");
  const { openSqlite } = await import("./sqlite.ts");

  await loadMapCsvText();
  const before = {
    id: "node:90000111",
    tipo: "shop" as const,
    name: "Roderich",
    lat: 19.1,
    lon: -70.5,
    address: "Calle 1",
    description: "Pagos en sats",
    notes: "",
    score: 0,
    votes: 0,
    logo: "",
    socials: "",
    hours: "",
    pays: "",
    created: 1,
    token: "",
    verifiedAt: 2,
  };
  openSqlite()
    .prepare(
      `INSERT INTO map_rows(id, tipo, name, lat, lon, address, description, notes, score, votes, logo, socials, hours, pays, created, token, verified_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run(
      before.id,
      before.tipo,
      before.name,
      before.lat,
      before.lon,
      before.address,
      before.description,
      before.notes,
      before.score,
      before.votes,
      before.logo,
      before.socials,
      before.hours,
      before.pays,
      before.created,
      before.token,
      before.verifiedAt,
    );

  const made = proposePatch(before, { hours: "lun09001800", address: "Calle 2" }, "");
  assert.equal("patch" in made, true);
  if (!("patch" in made)) return;
  made.patch.vouchCommunityId = "btcmap:bitcoin-dominicana";
  made.patch.vouchedBy = "Bitcoin Dominicana";
  const at = Date.parse("2026-05-12T15:00:00.000Z");
  const rows = parseMapCsv(await loadMapCsvText());
  const next = applyListingPatch(rows, made.patch, at);
  const applied = next.find((r) => r.id === before.id);
  assert.ok(applied);
  openSqlite()
    .prepare(
      `UPDATE map_rows SET name=?, address=?, hours=?, verified_at=?, vouch_community_id=?, vouched_by=?, vouch_meta=? WHERE id=?`,
    )
    .run(
      applied!.name,
      applied!.address,
      applied!.hours,
      applied!.verifiedAt,
      applied!.vouchCommunityId || "",
      applied!.vouchedBy || "",
      applied!.vouchMeta || "",
      before.id,
    );

  const stored = parseMapCsv(await loadMapCsvText()).find((r) => r.id === before.id);
  assert.ok(stored);
  assert.equal(stored?.vouchedBy, "Bitcoin Dominicana");
  const meta = JSON.parse(stored?.vouchMeta || "[]") as { at: number; fields: string[] }[];
  assert.equal(meta[0]?.at, at);
  assert.deepEqual(meta[0]?.fields, ["address", "hours"]);
  assert.equal((stored?.vouchMeta || "").includes("Calle"), false);
  assert.equal((stored?.vouchMeta || "").includes("lun09001800"), false);

  const round = parseMapCsv(stringifyMapCsv([stored!]))[0];
  assert.equal(round?.vouchMeta, stored?.vouchMeta);

  const sql = openSqlite().prepare("SELECT vouch_meta, vouched_by FROM map_rows WHERE id = ?").get(before.id);
  assert.equal(String(sql?.vouched_by || ""), "Bitcoin Dominicana");
  assert.match(String(sql?.vouch_meta || ""), /"hours"/);

  openSqlite()
    .prepare(
      `INSERT INTO map_rows(id, tipo, name, lat, lon, address, description, notes, score, votes, logo, socials, hours, pays, created, token, verified_at, vouch_community_id, vouched_by)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    )
    .run("node:90000112", "shop", "Legacy", 19.1, -70.5, "", "", "", 0, 0, "", "", "", "", 1, "", 2, "btcmap:bitcoin-dominicana", "Bitcoin Dominicana");
  const old = parseMapCsv(await loadMapCsvText()).find((r) => r.id === "node:90000112");
  assert.equal(old?.vouchedBy, "Bitcoin Dominicana");
  assert.equal(old?.vouchMeta || "", "");
});

test("an older map csv without vouchMeta still parses", async () => {
  const { parseMapCsv } = await import("../domain/map-csv.ts");
  const rows = parseMapCsv(
    "id,tipo,name,lat,lon,address,description,notes,score,votes,logo,socials,hours,pays,created,token,verifiedAt,vouchCommunityId,vouchedBy\n" +
      '"node:1","shop","Cafe","-34.9","-56.1","","","","0","0","","","","","1","","2","btcmap:bitcoin-dominicana","Bitcoin Dominicana"\n',
  );
  assert.equal(rows[0]?.vouchedBy, "Bitcoin Dominicana");
  assert.equal(rows[0]?.vouchMeta || "", "");
});
