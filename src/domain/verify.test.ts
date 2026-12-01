import assert from "node:assert/strict";
import { test } from "node:test";
import { communityIsPublic, communityTrust, listingTrust, normalizeProofUrl, proofOnDeclaredMedium, shopIsPublic, overlayPending, cargaVerifyGate, withFoundingProfile } from "./verify.ts";

test("user shop is public only after scrape", () => {
  assert.equal(shopIsPublic("local:-34.4,-57.8", 0), false);
  assert.equal(shopIsPublic("local:-34.4,-57.8", Date.now()), true);
  assert.equal(shopIsPublic("node:99", 0), true);
});

test("user community is public only after scrape; catalog and founding are not gated", () => {
  assert.equal(communityIsPublic({ id: "c:nodo-x", slug: "nodo-x", verifiedAt: 0 }), false);
  assert.equal(communityIsPublic({ id: "c:nodo-x", slug: "nodo-x", verifiedAt: 1 }), true);
  assert.equal(communityIsPublic({ id: "btcmap:abc", slug: "abc" }), true);
  assert.equal(communityIsPublic({ id: "c:cc-btc", slug: "cc-btc" }), true);
});

test("Consciencia Bitcoin ficha fills description and socials if overlay is empty", () => {
  const filled = withFoundingProfile({
    id: "c:cc-btc",
    slug: "cc-btc",
    name: "Consciencia Bitcoin",
    lat: -34.45,
    lon: -57.81,
    logo: "",
    description: "",
    links: [],
    createdAt: 0,
  });
  assert.match(filled.description, /psicología financiera/);
  assert.ok(filled.links.some((l) => l.key === "youtube" && l.url.includes("latamcriptomom")));
  assert.ok(filled.links.some((l) => l.key === "telegram"));
  const other = withFoundingProfile({
    id: "c:nodo-x",
    slug: "nodo-x",
    description: "",
    links: [],
  });
  assert.equal(other.description, "");
  assert.equal(other.links.length, 0);
});

test("overlay listing is not verified by two socials until CARGA is scraped", () => {
  const links = [
    { key: "web", url: "https://nodo.uy" },
    { key: "x", url: "https://x.com/nodo" },
  ];
  const open = listingTrust(links, 5, 4, false);
  assert.equal(open.identity, true);
  assert.equal(open.verified, true);
  const overlay = listingTrust(links, 5, 4, false, true);
  assert.equal(overlay.identity, true);
  assert.equal(overlay.verified, false);
  assert.equal(listingTrust(links, 5, 4, true, true).verified, true);
  const pending = communityTrust({
    id: "c:nodo-x",
    slug: "nodo-x",
    name: "Nodo",
    lat: 0,
    lon: 0,
    logo: "",
    description: "",
    links,
    createdAt: 1,
    verifiedAt: 0,
  });
  assert.equal(pending.verified, false);
});

test("normalizeProofUrl is empty until step 2", () => {
  assert.deepEqual(normalizeProofUrl(""), { error: "need" });
  assert.deepEqual(normalizeProofUrl("   "), { error: "need" });
});

test("normalizeProofUrl drops javascript and data", () => {
  assert.deepEqual(normalizeProofUrl("javascript:alert(1)"), { error: "links" });
  assert.deepEqual(normalizeProofUrl("data:text/html,x"), { error: "links" });
});

test("normalizeProofUrl keeps a long Instagram, Facebook or X post and its query", () => {
  const tail = `${"A".repeat(900)}&carga=CARGA-K7M2NP`;
  const rows = [
    `https://www.instagram.com/p/C8kL2mN9pQr/?img_index=2&igsh=${tail}`,
    `https://www.facebook.com/consciencia.bitcoin/posts/pfbid02AbCdEfGhIjKlMnOpQrStUvWxYz0123456789?comment_id=${tail}`,
    `https://x.com/bitacorabtc/status/1730123456789012345?s=46&t=${tail}`,
  ];
  for (const raw of rows) {
    const got = normalizeProofUrl(raw);
    assert.equal("url" in got && got.url.length > 500 && got.url.endsWith("CARGA-K7M2NP"), true);
  }
});

test("normalizeProofUrl allows Instagram post or reel, not bio", () => {
  const bio = normalizeProofUrl("https://instagram.com/nodo");
  assert.equal("error" in bio && bio.error, "instagram");
  const post = normalizeProofUrl("https://www.instagram.com/p/AbC123/");
  assert.equal("url" in post, true);
  const reel = normalizeProofUrl("https://www.instagram.com/reel/AbC123/");
  assert.equal("url" in reel, true);
});

test("overlayPending is only unverified local: or user c:", () => {
  assert.equal(overlayPending("local:-34.4,-57.8", 0), true);
  assert.equal(overlayPending("local:-34.4,-57.8", Date.now()), false);
  assert.equal(overlayPending("c:nodo-x", 0), true);
  assert.equal(overlayPending("c:nodo-x", 1), false);
  assert.equal(overlayPending("c:cc-btc", 0), false);
  assert.equal(overlayPending("btcmap:abc", 0), false);
  assert.equal(overlayPending("node:99", 0), false);
  assert.equal(overlayPending("osm:1", 0), false);
});

test("proof must be on a declared network or the declared site", () => {
  const declared = [
    { key: "instagram", url: "https://instagram.com/bouriks" },
    { key: "web", url: "https://bouriks.com.ar" },
  ];
  assert.equal(proofOnDeclaredMedium("https://www.instagram.com/p/AbC123/", declared), true);
  assert.equal(proofOnDeclaredMedium("https://www.bouriks.com.ar/novedades", declared), true);
  assert.equal(proofOnDeclaredMedium("https://x.com/bouriks/status/1", declared), false);
  assert.equal(proofOnDeclaredMedium("https://otro.com/post", declared), false);
  assert.equal(proofOnDeclaredMedium("https://instagram.com/p/AbC123/", [{ key: "web", url: "https://bouriks.com.ar" }]), false);
  assert.equal(proofOnDeclaredMedium("https://instagram.com/p/AbC123/", []), false);
});

test("cargaVerifyGate requires matching token and never accepts catalog", () => {
  assert.equal(cargaVerifyGate(undefined, "CARGA-ABC"), "missing");
  assert.equal(cargaVerifyGate({ id: "btcmap:abc", token: "CARGA-ABC", verifiedAt: 0 }, "CARGA-ABC"), "live");
  assert.equal(cargaVerifyGate({ id: "c:cc-btc", token: "CARGA-ABC", verifiedAt: 0 }, "CARGA-ABC"), "live");
  assert.equal(cargaVerifyGate({ id: "local:-34.4,-57.8", token: "CARGA-ABC", verifiedAt: 1 }, "CARGA-ABC"), "live");
  assert.equal(cargaVerifyGate({ id: "local:-34.4,-57.8", verifiedAt: 0 }, "CARGA-ABC"), "token");
  assert.equal(cargaVerifyGate({ id: "local:-34.4,-57.8", token: "CARGA-ABC", verifiedAt: 0 }, ""), "token");
  assert.equal(cargaVerifyGate({ id: "local:-34.4,-57.8", token: "CARGA-ABC", verifiedAt: 0 }, "CARGA-XYZ"), "token");
  assert.equal(cargaVerifyGate({ id: "c:nodo-x", token: "CARGA-ABC", verifiedAt: 0 }, "CARGA-ABC"), "ok");
  assert.equal(cargaVerifyGate({ id: "local:-34.4,-57.8", token: "CARGA-ABC", verifiedAt: 0 }, "CARGA-ABC"), "ok");
});

