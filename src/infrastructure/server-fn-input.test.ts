import assert from "node:assert/strict";
import { test } from "node:test";
import { imgSrc, logoUrl } from "../domain/map-csv.ts";
import { MAIL_RE } from "./contact-mail.ts";
import {
  CONTACT_MAIL_RE,
  InputError,
  readCancelCommunityPin,
  readCancelMapListing,
  readMarket,
  readNetworkEvents,
  readSaveMapCsv,
  readSendContact,
  readSubmitCommunityPin,
  readSubmitExperience,
  readSubmitListingPatch,
  readSubmitMapListing,
  readVerifyCommunityPin,
  readVerifyExperience,
  readVerifyMapListing,
} from "./server-fn-input.ts";

const ticket = {
  captchaId: "ab".repeat(9),
  captcha: "ABCDE",
  captchaNonce: "128",
  consent: true,
  textVersion: "2.19",
};

function rejected(run: () => unknown, sample: string) {
  assert.throws(run, (err: unknown) => {
    assert.ok(err instanceof InputError);
    assert.equal(err.message, "invalid");
    assert.equal(err.name, "InputError");
    assert.equal(err.stack, undefined);
    assert.equal(String(err.message).includes(sample), false);
    assert.equal("issues" in err, false);
    return true;
  });
}

test("the contact mail pattern stays the one the handler already uses", () => {
  assert.equal(CONTACT_MAIL_RE.source, MAIL_RE.source);
  assert.equal(CONTACT_MAIL_RE.test("ana@example.com"), true);
  assert.equal(CONTACT_MAIL_RE.test("not-an-email"), false);
});

test("a real place, vote, experience and contact still parse, and unknown keys are dropped", () => {
  const place = readSubmitMapListing({
    kind: "shop",
    name: "Café del Puerto",
    description: "Mate y llaves",
    notes: "",
    address: "Calle Real 1, Colonia del Sacramento, Uruguay",
    logo: "https://example.com/logo.png",
    lat: -34.47,
    lon: -57.84,
    socials: "web:https://example.com",
    hours: "lun0800120000000000",
    pays: "onchain|lightning",
    ...ticket,
    form: "shop",
    extra: "no",
  });
  assert.equal(place.name, "Café del Puerto");
  assert.equal("extra" in place, false);

  const vote = readSaveMapCsv({ csv: "id,tipo,name\nlocal:1,shop,Café\n", ...ticket, hp: "", injected: 1 });
  assert.equal(vote.csv.includes("Café"), true);
  assert.equal("injected" in vote, false);

  const xp = readSubmitExperience({
    activity: "Taller de llaves",
    city: "Colonia",
    when: "2026-11-02",
    recurrent: false,
    price: "21000",
    deal: false,
    ...ticket,
    form: "experience",
  });
  assert.equal(xp.city, "Colonia");

  const pin = readSubmitCommunityPin({
    name: "Nodo",
    blurb: "Encuentro semanal",
    links: ["https://example.com", "instagram.com/p/abc"],
    ...ticket,
    form: "pin",
  });
  assert.equal(pin.links?.length, 2);

  const contact = readSendContact({
    name: "Ana",
    email: " Ana@Example.com ",
    message: "Hola, quiero sumar un comercio.",
    topic: "map",
    auto: "Hola Ana:\n\nRecibimos tu mensaje en Bitácora.btc.",
    listingId: "local:-34.47000,-57.84000",
    hp: "",
    ...ticket,
    transfer: true,
    ack: true,
    form: "contact",
    relay: "https://evil.example",
  });
  assert.equal(contact.topic, "map");
  assert.equal("relay" in contact, false);
  assert.equal("auto" in contact, false);

  const proof = readVerifyExperience({ id: "xp:abc", proof: "instagram.com/p/AbC_12" });
  assert.equal(proof.proof, "instagram.com/p/AbC_12");

  const patch = readSubmitListingPatch({
    listingId: "local:-34.47000,-57.84000",
    name: "Café",
    lat: -34.4701,
    lon: -57.8401,
    community: false,
    vouchCommunityId: "btcmap:bitcoin-dominicana",
    communityLinks: [{ url: "https://x.com/unrelated-account" }],
    ...ticket,
    form: "patch",
  });
  assert.equal(patch.listingId.startsWith("local:"), true);
  assert.equal(patch.vouchCommunityId, "btcmap:bitcoin-dominicana");
  assert.equal("communityLinks" in patch, false);

  assert.equal(readNetworkEvents(undefined).page, undefined);
  assert.equal(readMarket({ range: "1w", liq: "1d" }).range, "1w");
  assert.equal(readCancelMapListing({ id: "local:1", token: "CARGA-ABC234" }).token, "CARGA-ABC234");
});

test("oversized and malformed writes are rejected without a stack or the payload", () => {
  const huge = "x".repeat(20_000);
  rejected(() => readSaveMapCsv({ csv: "a".repeat(350_001), ...ticket }), "aaaa");
  rejected(() => readSaveMapCsv({ csv: 12 as unknown as string }), "12");
  rejected(() => readSubmitMapListing({ ...ticket, kind: "admin" as "shop", name: "Café", lat: -34.4, lon: -57.8, form: "shop" }), "admin");
  rejected(() => readSubmitMapListing({ ...ticket, kind: "shop", name: "a".repeat(201), lat: -34.4, lon: -57.8, form: "shop" }), "aaaa");
  rejected(() => readSubmitMapListing({ ...ticket, kind: "shop", name: "Café", lat: 120, lon: -57.8, form: "shop" }), "120");
  rejected(() => readSubmitMapListing({ ...ticket, kind: "shop", name: "Café", lat: "-34.4" as unknown as number, lon: -57.8, form: "shop" }), "-34");
  rejected(() => readSubmitMapListing({ ...ticket, kind: "community", name: "Nodo", lat: -34.4, lon: -57.8, logo: "javascript:alert(1)", form: "community" }), "javascript");
  rejected(() => readSubmitExperience({ ...ticket, activity: huge, city: "Colonia", form: "experience" }), huge.slice(0, 20));
  rejected(() => readSubmitExperience({ ...ticket, activity: "Taller", city: "Colonia", price: { leak: "price-blob" } as unknown as string, form: "experience" }), "price-blob");
  rejected(() => readSubmitCommunityPin({ ...ticket, name: "Nodo", blurb: "a".repeat(221), form: "pin" }), "aaaa");
  rejected(() => readSubmitCommunityPin({ ...ticket, name: "Nodo", blurb: "Hola", links: "https://example.com" as unknown as string[], form: "pin" }), "example");
  rejected(
    () => readSubmitCommunityPin({ ...ticket, name: "Nodo", blurb: "Hola", links: Array.from({ length: 25 }, () => "https://example.com"), form: "pin" }),
    "example.com",
  );
  rejected(() => readVerifyExperience({ id: "xp:1", proof: "javascript:alert(1)" }), "javascript");
  rejected(() => readSubmitListingPatch({ ...ticket, listingId: "local:1", name: huge, form: "patch" }), huge.slice(0, 20));
  rejected(() => readSendContact({ name: "Ana", email: "not-an-email", message: "Hola", ...ticket, transfer: true, form: "contact" }), "not-an-email");
  rejected(() => readSendContact({ name: "Ana", email: "ana@example.com", message: "m".repeat(2001), ...ticket, transfer: true, form: "contact" }), "mmmm");
  rejected(() => readSendContact({ name: "Ana", email: "ana@example.com", message: "Hola", topic: "spam" as "general", ...ticket, transfer: true, form: "contact" }), "spam");
  rejected(() => readMarket({ range: "10y" as "1d", liq: "1d" }), "10y");
  rejected(() => readNetworkEvents({ page: 0, size: 100, continent: "atlantis" as "" }), "atlantis");
  rejected(() => readVerifyExperience({ id: "xp:1", proof: "https://instagram.com/p/AbC/?" + "q".repeat(2048) }), "qqqq");
});

function tracked(base: string, key: string) {
  const joiner = base.includes("?") ? "&" : "?";
  return `${base}${joiner}${key}=${"A".repeat(900)}&carga=CARGA-K7M2NP`;
}

test("long social proofs, business names and CARGA codes are accepted", () => {
  const ig = tracked("https://www.instagram.com/p/C8kL2mN9pQr/?img_index=2", "igsh");
  const fb = tracked("https://www.facebook.com/consciencia.bitcoin/posts/pfbid02AbCdEfGhIjKlMnOpQrStUvWxYz0123456789", "comment_id");
  const x = tracked("https://x.com/bitacorabtc/status/1730123456789012345?s=46", "t");
  for (const url of [ig, fb, x]) {
    assert.ok(url.length > 500 && url.length <= 2048, String(url.length));
    assert.equal(new URL(url).protocol, "https:");
  }
  const shop = readSubmitMapListing({
    ...ticket,
    kind: "shop",
    name: "Café",
    lat: -34.47,
    lon: -57.84,
    form: "shop",
  });
  assert.equal(shop.name, "Café");
  assert.equal(readVerifyMapListing({ id: "local:-34.47000,-57.84000", token: "CARGA-K7M2NP", proof: ig }).proof, ig);
  assert.equal(readVerifyExperience({ id: "xp:cafe", token: "CARGA-XXXX", proof: fb }).proof, fb);
  assert.equal(readVerifyCommunityPin({ id: "pin:1", proof: x }).proof, x);
  assert.equal(readCancelMapListing({ id: "local:-34.47000,-57.84000", token: "CARGA-K7M2NP" }).token, "CARGA-K7M2NP");
  assert.equal(readCancelCommunityPin({ id: "pin:1", token: "CARGA-XXXX" }).token, "CARGA-XXXX");

  const name = "Sociedad de Responsabilidad Limitada Consciencia Bitcoin y Servicios de Educación Financiera para el Río de la Plata";
  assert.ok(name.length > 80 && name.length <= 200);
  assert.equal(readSubmitMapListing({ ...ticket, kind: "shop", name, lat: -34.47, lon: -57.84, form: "shop" }).name, name);
  assert.equal(readSubmitMapListing({ ...ticket, kind: "community", name, slug: name, lat: -34.47, lon: -57.84, form: "community" }).slug, name);
  assert.equal(readSubmitListingPatch({ ...ticket, listingId: "local:-34.47000,-57.84000", name, form: "patch" }).name, name);
  assert.equal(readSubmitCommunityPin({ ...ticket, name, blurb: "Encuentro", links: [ig, fb, x], form: "pin" }).links?.[2], x);
});

test("D-VIVO-04 a patch can keep a pre-existing broken logo so the edit still saves", () => {
  const broken = "https://static.btcmap.org/images/communities/";
  const quoted = "https://'/";
  assert.equal(
    readSubmitListingPatch({
      ...ticket,
      listingId: "btcmap:bitcoin-githurai",
      name: "The Core - Bitcoin Githurai",
      logo: broken,
      form: "patch",
    }).logo,
    broken,
  );
  assert.equal(
    readSubmitListingPatch({
      ...ticket,
      listingId: "btcmap:bitcoin-githurai",
      name: "The Core - Bitcoin Githurai",
      logo: quoted,
      form: "patch",
    }).logo,
    quoted,
  );
  assert.equal(logoUrl(broken), "");
  assert.equal(imgSrc(broken), "");
  assert.equal(logoUrl(quoted), "");
  assert.equal(imgSrc(quoted), "");
});
