import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { albumCardDownloadInfo } from "./album-catalog.ts";
import {
  albumCardFields,
  buildAlbumCard,
  canonicalAlbumCardBytes,
  parseAlbumCard,
  randomAlbumSerial,
} from "./album-card.ts";

const SERIAL = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
const ART = "a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61";

function sampleCard() {
  return buildAlbumCard({
    kind: "card",
    serial: SERIAL,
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
    '{"cardId":"c01","edition":1,"illustrationSha256":"a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61","kind":"card","lang":"es","phrase":"Bitcoin empezó como un texto. Cualquiera puede leerlo.","serial":"000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f","site":"bitacorabtc.org","v":1}',
  );
  const fields = albumCardFields(once);
  assert.deepEqual(Object.keys(fields).sort(), [
    "cardId",
    "edition",
    "illustrationSha256",
    "kind",
    "lang",
    "phrase",
    "serial",
    "site",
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
    "salt",
    "date",
    "license",
    "credit",
    "traits",
    "rarity",
  ]) {
    assert.equal(key in fields, false);
  }
  const text = new TextDecoder().decode(canonicalAlbumCardBytes(sampleCard()));
  assert.equal(/\d{4}-\d{2}-\d{2}T/.test(text), false);
  assert.equal(/\d{2}:\d{2}/.test(text), false);
  assert.match(String(fields.serial), /^[0-9a-f]{64}$/);
});

test("serial is 32 random bytes as 64 hex chars", () => {
  const serial = randomAlbumSerial((buf) => {
    buf.fill(0xab);
    return buf;
  });
  assert.equal(serial, "ab".repeat(32));
});

test("licence and credit stay in downloadable catalog info, bound by illustration hash", () => {
  const info = albumCardDownloadInfo(sampleCard());
  assert.equal(info.license, "CC BY-NC-SA 4.0");
  assert.equal(info.credit, "bitacorabtc.org");
  assert.equal(info.illustrationSha256, ART);
  const leafText = new TextDecoder().decode(canonicalAlbumCardBytes(info.leaf));
  assert.equal(leafText.includes("license"), false);
  assert.equal(leafText.includes("credit"), false);
});

test("v1.1 kinds commemorative, country and monument parse", () => {
  const commemorative = buildAlbumCard({
    kind: "commemorative",
    serial: SERIAL,
    illustrationSha256: ART,
    milestoneId: "album-complete",
  });
  assert.equal(commemorative.milestoneId, "album-complete");
  const country = buildAlbumCard({
    kind: "country",
    serial: SERIAL,
    illustrationSha256: ART,
    countryCode: "UY",
    phrase: "No need to ask permission. You can verify.",
    lang: "en",
  });
  assert.equal(country.countryCode, "UY");
  const monument = buildAlbumCard({
    kind: "monument",
    serial: SERIAL,
    illustrationSha256: ART,
    monumentId: "cabildo-montevideo",
    countryCode: "UY",
  });
  assert.equal(monument.monumentId, "cabildo-montevideo");
});

test("unknown fields, nickname, extras and old kind names are rejected", () => {
  assert.throws(() => parseAlbumCard({ ...sampleCard(), nickname: "faro" }), /forbidden/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), extra: true }), /unknown/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), kind: "milestone" }), /kind/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), kind: "country-special" }), /kind/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), salt: "aa".repeat(32) }), /forbidden/);
  assert.throws(() => parseAlbumCard({ ...sampleCard(), date: "2026-12-31" }), /forbidden/);
  assert.throws(
    () =>
      parseAlbumCard({
        kind: "commemorative",
        v: 1,
        site: "bitacorabtc.org",
        serial: SERIAL,
        edition: 1,
        illustrationSha256: ART,
        milestoneId: "album-complete",
        commemorativeId: "album-complete",
      }),
    /unknown/,
  );
  assert.throws(
    () =>
      parseAlbumCard({
        kind: "country",
        v: 1,
        site: "bitacorabtc.org",
        serial: SERIAL,
        edition: 1,
        illustrationSha256: ART,
        countryCode: "UY",
        phrase: "solo frase",
      }),
    /phrase/,
  );
});

test("a catalog phrase may contain the letters nft or token", () => {
  const card = buildAlbumCard({
    kind: "card",
    serial: SERIAL,
    illustrationSha256: ART,
    cardId: "c01",
    phrase: "A token of the lesson, not a collectible.",
    lang: "en",
  });
  assert.equal(card.phrase, "A token of the lesson, not a collectible.");
});

test("card builder stays separate from the nickname PNG flow", () => {
  const cardSrc = readFileSync(new URL("./album-card.ts", import.meta.url), "utf8");
  const albumSrc = readFileSync(new URL("./album21.ts", import.meta.url), "utf8");
  const ui = readFileSync(new URL("../components/aprender/album-21.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(cardSrc, /isoWithMsAndTz|from "\.\/album21|album-21\.tsx/);
  assert.match(cardSrc, /"nickname"/);
  assert.match(albumSrc, /isoWithMsAndTz/);
  assert.match(ui, /generatePng/);
  assert.doesNotMatch(ui, /buildAlbumCard|canonicalAlbumCardBytes|randomAlbumSerial/);
});
