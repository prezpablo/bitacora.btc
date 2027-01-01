import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { albumCardDownloadInfo, catalogEntryForIssue } from "./album-catalog.ts";
import {
  albumLeafFields,
  canonicalAlbumLeafBytes,
  canonicalIssuedCardJson,
  parseAlbumIssueRequest,
  parseAlbumLeaf,
  parseIssuedCard,
  parseJsonObjectNoDupes,
  randomAlbumNonce,
  randomAlbumSerial,
} from "./album-card.ts";
import { cardStatusAfterRevocation, keyForIssuedDay, parseAlbumKeyLog } from "./album-keys.ts";

const SERIAL = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
const ART = "a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61";
const NONCE = "a0a1a2a3a4a5a6a7a8a9aaabacadaeaf";
const KEY = "da4a20f816b4b87c";
const SIG = "41".repeat(64);

function sampleCard() {
  return parseIssuedCard({
    v: 1,
    site: "bitacorabtc.org",
    kind: "card",
    cardId: "c01",
    edition: 1,
    illustrationSha256: ART,
    nonce: NONCE,
    issuedDay: "2027-01-01",
    keyId: KEY,
  });
}

function sampleLeaf() {
  return parseAlbumLeaf({
    v: 2,
    site: "bitacorabtc.org",
    card: sampleCard(),
    cardSig: SIG,
    serial: SERIAL,
  });
}

test("canonical issued card bytes are stable, sorted and language-neutral", () => {
  const text = canonicalIssuedCardJson(sampleCard());
  assert.doesNotMatch(text, /": |, |\{ |\[ /);
  assert.equal(
    text,
    '{"cardId":"c01","edition":1,"illustrationSha256":"a8b0241f02961e99622613c06998e6a262e665d23464efb70e45be49fab18c61","issuedDay":"2027-01-01","keyId":"da4a20f816b4b87c","kind":"card","nonce":"a0a1a2a3a4a5a6a7a8a9aaabacadaeaf","site":"bitacorabtc.org","v":1}',
  );
  assert.equal(text.includes("lang"), false);
  assert.equal(text.includes("phrase"), false);
  assert.equal(text.includes("serial"), false);
});

test("leaf v2 commits to the issued card, signature and serial", () => {
  const fields = albumLeafFields(canonicalAlbumLeafBytes(sampleLeaf()));
  assert.deepEqual(Object.keys(fields).sort(), ["card", "cardSig", "serial", "site", "v"]);
  assert.equal(fields.v, 2);
  for (const key of ["nickname", "lang", "phrase", "salt", "license", "credit", "nonce"]) {
    assert.equal(key in fields, false);
  }
});

test("serial is 32 random bytes and nonce is 16 random bytes", () => {
  assert.equal(
    randomAlbumSerial((buf) => {
      buf.fill(0xab);
      return buf;
    }),
    "ab".repeat(32),
  );
  assert.equal(
    randomAlbumNonce((buf) => {
      buf.fill(0xcd);
      return buf;
    }),
    "cd".repeat(16),
  );
});

test("licence and credit stay in downloadable catalog info, bound by illustration hash", () => {
  const info = albumCardDownloadInfo(sampleLeaf());
  assert.equal(info.license, "CC BY-NC-SA 4.0");
  assert.equal(info.credit, "bitacorabtc.org");
  assert.equal(info.illustrationSha256, ART);
  const leafText = new TextDecoder().decode(canonicalAlbumLeafBytes(info.leaf));
  assert.equal(leafText.includes("license"), false);
  assert.equal(leafText.includes("credit"), false);
});

test("v1.3 kinds commemorative, country and monument parse with unique cardIds", () => {
  const commemorative = parseIssuedCard({
    v: 1,
    site: "bitacorabtc.org",
    kind: "commemorative",
    cardId: "m-album-complete",
    edition: 1,
    illustrationSha256: ART,
    nonce: NONCE,
    issuedDay: "2027-01-01",
    keyId: KEY,
    milestoneId: "album-complete",
  });
  assert.equal(commemorative.cardId, "m-album-complete");
  const country = parseIssuedCard({
    v: 1,
    site: "bitacorabtc.org",
    kind: "country",
    cardId: "p-uy",
    edition: 1,
    illustrationSha256: ART,
    nonce: NONCE,
    issuedDay: "2027-01-01",
    keyId: KEY,
    countryCode: "UY",
  });
  assert.equal(country.countryCode, "UY");
  const monument = parseIssuedCard({
    v: 1,
    site: "bitacorabtc.org",
    kind: "monument",
    cardId: "n-cabildo-montevideo",
    edition: 1,
    illustrationSha256: ART,
    nonce: NONCE,
    issuedDay: "2027-01-01",
    keyId: KEY,
    monumentId: "cabildo-montevideo",
    countryCode: "UY",
  });
  assert.equal(monument.monumentId, "cabildo-montevideo");
});

test("unknown fields, nickname, lang, phrase and legacy v1 leaves are rejected", () => {
  assert.throws(() => parseIssuedCard({ ...sampleCard(), nickname: "faro" }), /forbidden/);
  assert.throws(() => parseIssuedCard({ ...sampleCard(), extra: true }), /unknown/);
  assert.throws(() => parseIssuedCard({ ...sampleCard(), lang: "es" }), /forbidden/);
  assert.throws(() => parseIssuedCard({ ...sampleCard(), phrase: "hola" }), /forbidden/);
  assert.throws(() => parseAlbumLeaf({ ...sampleLeaf(), v: 1 }), /legacy/);
  assert.throws(() => parseAlbumLeaf({ ...sampleLeaf(), serial: SERIAL, salt: "aa" }), /forbidden/);
  assert.throws(
    () => parseAlbumIssueRequest({ cardId: "c01", kind: "card", nonce: NONCE }),
    /body/,
  );
  assert.equal(catalogEntryForIssue("c01", "card")?.illustrationSha256, ART);
  assert.equal(catalogEntryForIssue("c16", "card")?.cardId, "c16");
  assert.equal(catalogEntryForIssue("c17", "card"), null);
  assert.equal(catalogEntryForIssue("c21", "card"), null);
  assert.equal(catalogEntryForIssue("m-album-complete", "commemorative"), null);
  assert.equal(catalogEntryForIssue("p-uy", "country"), null);
  assert.equal(catalogEntryForIssue("n-cabildo-montevideo", "monument"), null);
});

test("issue request JSON rejects duplicate keys", () => {
  assert.throws(
    () => parseJsonObjectNoDupes('{"cardId":"c01","cardId":"c02","kind":"card"}'),
    /duplicate/,
  );
  assert.throws(
    () => parseJsonObjectNoDupes('{"cardId":"c01","card\\u0049d":"c02","kind":"card"}'),
    /duplicate/,
  );
  const parsed = parseJsonObjectNoDupes('{"cardId":"c01","kind":"card"}');
  assert.deepEqual(parseAlbumIssueRequest(parsed), { cardId: "c01", kind: "card" });
});

test("card key day window and revocation predating rule", () => {
  const log = parseAlbumKeyLog({
    v: 1,
    keys: [
      {
        keyId: KEY,
        publicKey: "11".repeat(32),
        validFromBatch: 1,
        validToBatch: null,
        validFromDay: "2027-01-01",
        validToDay: "2027-12-31",
        status: "active",
      },
    ],
    transitions: [],
    revocations: [],
  });
  assert.equal(keyForIssuedDay(log, KEY, "2027-01-01")?.keyId, KEY);
  assert.equal(keyForIssuedDay(log, KEY, "2026-12-31"), null);
  assert.equal(keyForIssuedDay(log, KEY, "2028-01-01"), null);
  assert.equal(
    cardStatusAfterRevocation({
      compromisedAt: "2027-06-01T00:00:00Z",
      otsBlockTime: "2027-05-30T00:00:00Z",
    }),
    "valid",
  );
  assert.equal(
    cardStatusAfterRevocation({
      compromisedAt: "2027-06-01T00:00:00Z",
      otsBlockTime: "2027-05-31T12:00:00Z",
    }),
    "suspect",
  );
  assert.equal(
    cardStatusAfterRevocation({ compromisedAt: "2027-06-01T00:00:00Z", otsBlockTime: null }),
    "suspect",
  );
});

test("card builder stays separate from the nickname PNG flow", () => {
  const cardSrc = readFileSync(new URL("./album-card.ts", import.meta.url), "utf8");
  const albumSrc = readFileSync(new URL("./album21.ts", import.meta.url), "utf8");
  const ui = readFileSync(new URL("../components/aprender/album-21.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(cardSrc, /isoWithMsAndTz|from "\.\/album21|album-21\.tsx/);
  assert.match(cardSrc, /"nickname"/);
  assert.match(albumSrc, /isoWithMsAndTz/);
  assert.match(ui, /generatePng/);
  assert.doesNotMatch(ui, /parseAlbumLeaf|canonicalAlbumLeafBytes|randomAlbumSerial/);
});
