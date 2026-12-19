import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { communityVouchProofGate, communityVouchStartGate } from "../domain/community-vouch.ts";

test("server resolves vouch community links and ignores client-supplied ones", async () => {
  process.env.BITACORA_SQLITE = join(mkdtempSync(join(tmpdir(), "vouch-comm-")), "t.sqlite");
  process.env.BITACORA_CATALOG_SYNC = "0";
  const { replaceCatalog } = await import("./catalog.ts");
  const { resolveVouchCommunity, searchVouchCommunityRows } = await import("./vouch-communities.ts");
  const { communityVouchProofGate: proofGate } = await import("../domain/community-vouch.ts");

  const pads = Array.from({ length: 50 }, (_, i) => ({
    id: `pad:${i}`,
    lat: 1,
    lon: 1,
    name: `Pad ${i}`,
    category: "lugar",
    createdAt: 1,
  }));
  replaceCatalog(
    pads,
    [
      {
        id: "btcmap:bitcoin-dominicana",
        slug: "bitcoin-dominicana",
        name: "Bitcoin Dominicana",
        lat: 19.12,
        lon: -71.07,
        logo: "",
        description: "Comunidad",
        links: [
          { key: "x", label: "x", url: "https://x.com/btcdominicana" },
          { key: "web", label: "web", url: "https://bitcoindominicana.com/" },
        ],
        createdAt: 1,
      },
      {
        id: "btcmap:sin-redes",
        slug: "sin-redes",
        name: "Sin Redes",
        lat: 18,
        lon: -70,
        logo: "",
        description: "",
        links: [],
        createdAt: 1,
      },
    ],
    false,
  );

  const resolved = await resolveVouchCommunity("btcmap:bitcoin-dominicana");
  assert.ok(resolved);
  assert.equal(resolved?.name, "Bitcoin Dominicana");
  assert.equal(
    resolved?.links.some((l) => l.url.includes("btcdominicana")),
    true,
  );

  const clientLinks = [{ url: "https://x.com/unrelated-account" }];
  assert.equal(
    communityVouchStartGate({
      listingId: "node:13424595224",
      merchantLinks: [],
      vouchCommunityId: "btcmap:bitcoin-dominicana",
      communityLinks: resolved?.links,
      clientLinks,
    }),
    "ok",
  );
  assert.equal(proofGate("https://x.com/btcdominicana/status/1", resolved?.links, clientLinks), "ok");
  assert.equal(proofGate("https://facebook.com/unrelated-account/posts/1", resolved?.links, clientLinks), "medium");
  assert.equal(communityVouchProofGate("https://njump.me/npub1newedit", resolved?.links, [{ url: "https://njump.me/npub1newedit" }]), "medium");

  assert.equal(await resolveVouchCommunity("btcmap:sin-redes"), null);
  assert.equal(await resolveVouchCommunity("btcmap:missing"), null);
  assert.equal(await resolveVouchCommunity("c:pending-nodo"), null);

  const hits = await searchVouchCommunityRows("dominicana");
  assert.equal(hits[0]?.id, "btcmap:bitcoin-dominicana");
  assert.match(hits[0]?.list || "", /X|bitcoindominicana/);
  assert.equal(
    hits.some((h) => h.id === "btcmap:sin-redes"),
    false,
  );
});
