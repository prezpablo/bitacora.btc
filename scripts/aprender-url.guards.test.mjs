import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { LEARN_HUB, LEARN_SECTION_IDS, OLD_HASH_MAP } from "../src/domain/nav.ts";
import { LEGACY_HASH_PLACE, LECTURAS, retainHomeSearch } from "../src/domain/aprender-nav.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("index validateSearch keeps lang and Aprender params", () => {
  const index = read("src/routes/index.tsx");
  assert.match(index, /validateSearch:\s*retainHomeSearch/);
  assert.match(read("src/routes/__root.tsx"), /validateSearch:\s*retainLangSearch/);
  assert.match(read("src/routes/legal.tsx"), /validateSearch:\s*retainLangSearch/);
  assert.deepEqual(retainHomeSearch({ lang: "pt", aprender: "lecturas", paso: 2 }), {
    lang: "pt",
    aprender: "lecturas",
    paso: 2,
  });
});

test("legacy Aprender hashes stay in the public map and now point at a place", () => {
  for (const hash of ["aprender", "cuaderno", "conciencia", "faq-seo", "historia", "minado", "pulso", "repaso"]) {
    assert.ok(OLD_HASH_MAP[hash], hash);
    assert.ok(LEGACY_HASH_PLACE[hash], hash);
  }
  assert.deepEqual(
    LEARN_HUB.map((item) => item.hash),
    ["conciencia", "historia", "minado", "pulso", "repaso"],
  );
  assert.deepEqual(
    LECTURAS.map((row) => row.hash),
    LEARN_HUB.map((item) => item.hash),
  );
  for (const id of LEARN_SECTION_IDS) {
    assert.ok(typeof id === "string" && id.length > 0);
  }
});

test("Aprender views read the URL instead of only local state", () => {
  const app = read("src/components/aprender/aprender-app.tsx");
  assert.match(app, /useAprenderLocation/);
  assert.match(app, /navigateAprender/);
  assert.match(app, /aria-live="polite"/);
  assert.doesNotMatch(app, /const \[labView, setLabView\] = useState/);
  assert.doesNotMatch(app, /const \[sceneId, setSceneId\] = useState/);
  assert.doesNotMatch(app, /const \[showMyths, setShowMyths\] = useState/);
  const header = read("src/components/site-header.tsx");
  assert.match(header, /hashchange/);
  assert.match(header, /placeFromLegacyHash|navigateAprender|LEGACY_HASH_PLACE/);
});

test("legal and featured events stay untouched by Aprender URL work", () => {
  assert.doesNotMatch(read("src/routes/legal.tsx"), /aprender/);
  assert.doesNotMatch(read("src/content/featured-events.ts"), /aprender=/);
});
