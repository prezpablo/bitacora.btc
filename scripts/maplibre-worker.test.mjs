import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (name) => readFileSync(new URL(`../src/components/map/${name}`, import.meta.url), "utf8");

test("maplibre worker is the Vite bundle, not the missing sibling mjs", () => {
  const worker = read("maplibre-worker.ts");
  assert.match(worker, /setWorkerUrl/);
  assert.match(worker, /maplibre-gl\/dist\/maplibre-gl-worker\.mjs\?worker&url/);
  const map = read("spend-map.tsx");
  const gate = read("map-gate.tsx");
  assert.match(map, /ensureMapLibreWorker\(\)/);
  assert.match(gate, /ensureMapLibreWorker\(\)/);
  assert.doesNotMatch(map, /import\("maplibre-gl"\)/);
  const titleAt = map.indexOf("revealMapTitle");
  const sectionAt = map.indexOf("ref={titleRef}");
  assert.ok(titleAt > 0 && sectionAt > titleAt);
  assert.match(map, /scroll-mt-\[var\(--header-offset\)\]/);
});
