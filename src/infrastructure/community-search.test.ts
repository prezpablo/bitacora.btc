import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("buscar por nombre junta catálogo BTC Map, CSV y overlay", async () => {
  process.env.BITACORA_SQLITE = join(mkdtempSync(join(tmpdir(), "comm-search-")), "t.sqlite");
  process.env.BITACORA_CATALOG_SYNC = "0";
  const { replaceCatalog } = await import("./catalog.ts");
  const { searchCommunities } = await import("./btc-map.ts");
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
        id: "btcmap:la-crypta",
        slug: "la-crypta",
        name: "La Crypta",
        lat: -34.6,
        lon: -58.4,
        logo: "",
        description: "BTC Map · south-america",
        links: [],
        createdAt: 1,
      },
      {
        id: "btcmap:bitcoin-cordoba",
        slug: "bitcoin-cordoba",
        name: "Bitcoin Córdoba",
        lat: 37.85,
        lon: -4.71,
        logo: "",
        description: "BTC Map · europe",
        links: [],
        createdAt: 1,
      },
    ],
    false,
  );

  assert.equal((await searchCommunities("LA CRYPTA"))[0]?.name, "La Crypta");
  assert.equal((await searchCommunities("cordoba"))[0]?.name, "Bitcoin Córdoba");
  assert.equal((await searchCommunities("CÓRDOBA"))[0]?.name, "Bitcoin Córdoba");
  assert.equal((await searchCommunities("consciencia"))[0]?.id, "c:cc-btc");
  assert.equal((await searchCommunities("Cónsciencia"))[0]?.name, "Consciencia Bitcoin");
  const dominicana = await searchCommunities("bitcoin dominicana");
  assert.equal(dominicana[0]?.id, "btcmap:bitcoin-dominicana");
  assert.equal(dominicana[0]?.name, "Bitcoin Dominicana");
  assert.equal((await searchCommunities("DOMINICANA"))[0]?.name, "Bitcoin Dominicana");
});
