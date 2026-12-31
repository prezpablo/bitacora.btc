import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  albumCardDate,
  albumCardFields,
  buildAlbumCard,
  canonicalAlbumCardBytes,
  parseAlbumCard,
  randomAlbumSalt,
  randomAlbumSerial,
} from "./album-card.ts";

const SERIAL = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
const SALT = "ffeeddccbbaa99887766554433221100ffeeddccbbaa99887766554433221100";
const ART = "11".repeat(32);

function sampleCard() {
  return buildAlbumCard({
    kind: "card",
    serial: SERIAL,
    salt: SALT,
    date: "2026-12-31",
    illustrationSha256: ART,
    cardId: "c01",
    phrase: "Bitcoin empezó como un texto. Cualquiera puede leerlo.",
    lang: "es",
  });
}

test("canonical card bytes are stable, sorted and contain only allowed fields", () => {
  const once = canonicalAlbumCardBytes(sampleCard());
  const twice = canonicalAlbumCardBytes(sampleCard());
  assert.deepEqual(once, twice);
  const text = new TextDecoder().decode(once);
  assert.doesNotMatch(text, /": |, |\{ |\[ /);
  assert.equal(
    text,
    '{"cardId":"c01","credit":"bitacorabtc.org","date":"2026-12-31","edition":1,"illustrationSha256":"1111111111111111111111111111111111111111111111111111111111111111","kind":"card","lang":"es","license":"CC BY-NC-SA 4.0","phrase":"Bitcoin empezó como un texto. Cualquiera puede leerlo.","salt":"ffeeddccbbaa99887766554433221100ffeeddccbbaa99887766554433221100","serial":"000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f","site":"bitacorabtc.org","traits":{"family":"base"},"v":1}',
  );
  const fields = albumCardFields(once);
  assert.deepEqual(Object.keys(fields).sort(), [
    "cardId",
    "credit",
    "date",
    "edition",
    "illustrationSha256",
    "kind",
    "lang",
    "license",
    "phrase",
    "salt",
    "serial",
    "site",
    "traits",
    "v",
  ]);
});

test("card metadata never includes nickname, answers, exact time or device data", () => {
  const fields = albumCardFields(canonicalAlbumCardBytes(sampleCard()));
  for (const key of [
    "nickname",
    "nick",
    "answers",
    "generatedAt",
    "nonce",
    "userAgent",
    "device",
    "timezone",
  ]) {
    assert.equal(key in fields, false);
  }
  const text = new TextDecoder().decode(canonicalAlbumCardBytes(sampleCard()));
  assert.equal(/\d{4}-\d{2}-\d{2}T/.test(text), false);
  assert.equal(/\d{2}:\d{2}/.test(text), false);
  assert.equal(String(fields.date).length, 10);
  assert.match(String(fields.salt), /^[0-9a-f]{64}$/);
  assert.equal(text.toLowerCase().includes("nft"), false);
  assert.equal(text.toLowerCase().includes("token"), false);
});

test("serial and salt are 32 random bytes as 64 hex chars", () => {
  const serial = randomAlbumSerial((buf) => {
    buf.fill(0xab);
    return buf;
  });
  const salt = randomAlbumSalt((buf) => {
    buf.fill(0xcd);
    return buf;
  });
  assert.equal(serial, "ab".repeat(32));
  assert.equal(salt, "cd".repeat(32));
});

test("card date is UTC day precision", () => {
  assert.equal(albumCardDate(new Date("2026-12-31T23:59:59.999Z")), "2026-12-31");
  assert.equal(albumCardDate(new Date("2027-01-01T00:00:00.000Z")), "2027-01-01");
  assert.throws(() => parseAlbumCard({ ...sampleCard(), date: "2026-12-31T03:00:00Z" }), /date/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), date: "2026-02-31" }), /date/);
});

test("reserved kinds commemorative, country and monument parse", () => {
  const commemorative = buildAlbumCard({
    kind: "commemorative",
    serial: SERIAL,
    salt: SALT,
    date: "2026-12-31",
    illustrationSha256: ART,
    commemorativeId: "album-complete",
  });
  assert.equal(commemorative.traits.family, "commemorative");
  const country = buildAlbumCard({
    kind: "country",
    serial: SERIAL,
    salt: SALT,
    date: "2026-12-31",
    illustrationSha256: ART,
    countryCode: "UY",
  });
  assert.equal(country.countryCode, "UY");
  const monument = buildAlbumCard({
    kind: "monument",
    serial: SERIAL,
    salt: SALT,
    date: "2026-12-31",
    illustrationSha256: ART,
    monumentId: "cabildo-montevideo",
    countryCode: "UY",
  });
  assert.equal(monument.monumentId, "cabildo-montevideo");
});

test("unknown fields, nickname and SPEC kind names are rejected", () => {
  assert.throws(() => parseAlbumCard({ ...sampleCard(), nickname: "faro" }), /forbidden/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), extra: true }), /unknown/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), kind: "milestone" }), /kind/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), kind: "country-special" }), /kind/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), salt: undefined }), /salt/);
});

test("card builder stays separate from the nickname PNG flow", () => {
  const cardSrc = readFileSync(new URL("./album-card.ts", import.meta.url), "utf8");
  const albumSrc = readFileSync(new URL("./album21.ts", import.meta.url), "utf8");
  const ui = readFileSync(new URL("../components/aprender/album-21.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(cardSrc, /isoWithMsAndTz|from "\.\/album21|album-21\.tsx/);
  assert.match(cardSrc, /"nickname"/);
  assert.match(albumSrc, /isoWithMsAndTz/);
  assert.match(ui, /generatePng/);
  assert.doesNotMatch(ui, /buildAlbumCard|canonicalAlbumCardBytes|randomAlbumSalt/);
});
