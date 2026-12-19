import assert from "node:assert/strict";
import { test } from "node:test";
import { editProofGate } from "./edit-proof.ts";
import {
  communityVouchProofGate,
  communityVouchStartGate,
  listingIsCommunity,
  listingIsMerchant,
  merchantMayUseCommunityVouch,
} from "./community-vouch.ts";

const MERCHANT = "node:13424595224";
const COMMUNITY = "btcmap:bitcoin-dominicana";
const COMMUNITY_LINKS = [
  { key: "web" as const, url: "https://bitcoindominicana.com/" },
  { key: "x" as const, url: "https://x.com/btcdominicana" },
  { key: "instagram" as const, url: "https://instagram.com/bitcoindominicana/" },
];
const CLIENT_LINKS = [{ key: "x" as const, url: "https://x.com/unrelated-account" }];
const ADDED = { key: "nostr" as const, url: "https://njump.me/npub1newedit" };

test("a linkless merchant may ask a community with public links to vouch", () => {
  assert.equal(listingIsMerchant(MERCHANT, "shop"), true);
  assert.equal(listingIsCommunity(COMMUNITY, "community"), true);
  assert.equal(merchantMayUseCommunityVouch({ listingId: MERCHANT, tipo: "shop", merchantLinks: [] }), true);
  assert.equal(
    communityVouchStartGate({
      listingId: MERCHANT,
      tipo: "shop",
      merchantLinks: [],
      vouchCommunityId: COMMUNITY,
      communityLinks: COMMUNITY_LINKS,
    }),
    "ok",
  );
  assert.equal(communityVouchProofGate("https://x.com/btcdominicana/status/1", COMMUNITY_LINKS), "ok");
  assert.equal(communityVouchProofGate("https://bitcoindominicana.com/post", COMMUNITY_LINKS), "ok");
});

test("proof from an unrelated social link or a newly proposed merchant link fails", () => {
  assert.equal(communityVouchProofGate("https://facebook.com/unrelated-account/posts/1", COMMUNITY_LINKS), "medium");
  assert.equal(communityVouchProofGate("https://njump.me/npub1newedit", COMMUNITY_LINKS, [ADDED]), "medium");
  assert.equal(communityVouchProofGate("https://facebook.com/btcdominicana/posts/1", COMMUNITY_LINKS), "medium");
  assert.equal(editProofGate("https://x.com/btcdominicana/status/1", []), "nolinks");
});

test("a merchant that already has links cannot use a community vouch", () => {
  const existing = [{ key: "web" as const, url: "https://cafe.example/" }];
  assert.equal(merchantMayUseCommunityVouch({ listingId: MERCHANT, merchantLinks: existing }), false);
  assert.equal(
    communityVouchStartGate({
      listingId: MERCHANT,
      tipo: "shop",
      merchantLinks: existing,
      vouchCommunityId: COMMUNITY,
      communityLinks: COMMUNITY_LINKS,
    }),
    "haslinks",
  );
  assert.equal(editProofGate("https://cafe.example/post", existing), "ok");
});

test("a community listing cannot use another community's vouch", () => {
  assert.equal(
    communityVouchStartGate({
      listingId: "c:nodo-sur",
      tipo: "community",
      community: true,
      merchantLinks: [],
      vouchCommunityId: COMMUNITY,
      communityLinks: COMMUNITY_LINKS,
    }),
    "notmerchant",
  );
  assert.equal(
    communityVouchStartGate({
      listingId: COMMUNITY,
      tipo: "community",
      merchantLinks: [],
      vouchCommunityId: "c:cc-btc",
      communityLinks: COMMUNITY_LINKS,
    }),
    "notmerchant",
  );
});

test("unknown or linkless vouchCommunityId fails, and client-supplied community links are ignored", () => {
  assert.equal(
    communityVouchStartGate({
      listingId: MERCHANT,
      merchantLinks: [],
      vouchCommunityId: "",
      communityLinks: COMMUNITY_LINKS,
    }),
    "nolinks",
  );
  assert.equal(
    communityVouchStartGate({
      listingId: MERCHANT,
      merchantLinks: [],
      vouchCommunityId: "btcmap:missing",
      communityLinks: [],
    }),
    "vouch",
  );
  assert.equal(
    communityVouchStartGate({
      listingId: MERCHANT,
      merchantLinks: [],
      vouchCommunityId: COMMUNITY,
      communityLinks: [],
      clientLinks: CLIENT_LINKS,
    }),
    "vouch",
  );
  assert.equal(communityVouchProofGate("https://x.com/unrelated-account/status/9", [{ url: "https://t.me/bitcoindominicana" }], CLIENT_LINKS), "medium");
  assert.equal(communityVouchProofGate("https://x.com/btcdominicana/status/9", [], CLIENT_LINKS), "vouch");
});
